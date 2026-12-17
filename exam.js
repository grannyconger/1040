// exam.js
// Exam day, on the student's main page:
//   - the BEGIN EXAM button (top right) when the teacher opens the student's class
//   - the "how grading works" pop-up, then exam mode (two returns, one submit each)
//   - the results screen after the second return, with retest instructions under 80
//   - the retest, once the teacher turns it on for this student
//   - the full-screen lock: leaving full screen locks the screen until the teacher types the code
//
// Firestore (see firestore.rules):
//   settings/exam    { open: { "2B": bool, "4B": bool, "Test": bool } }   the teacher's class switches
//   retests/{email}  { allowed: bool }                                    the teacher's retest switch
//   exams/{uid}      { email, period, version, locked, lastActive,
//                      exam:   { started, "0": return, "1": return },
//                      retest: { started, "0": return, "1": return } }
//   a return:        { entries, submitted, points (of 20), score (of 100), at }

import { db, isTeacher } from "./fb.js";
import {
  doc, onSnapshot, setDoc, updateDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { scoreOf, finalOf, retestGrade, fmt, RETEST_CAP } from "./exam-grade.js";

const UNLOCK_CODE = "676767";   // the teacher types this to unlock a student who left full screen
const PASSING = 80;             // under this, the student gets a retest

// Students can review their answers next to the correct ones only during their own class's exam
// period (Eastern time), so one class can't pass answers to the other. "Test" (pitcrew@) can any time.
const REVIEW_WINDOWS = {
  "2B": { from: "2026-12-15T08:00:00-05:00", to: "2026-12-15T10:00:00-05:00", label: "Tuesday, Dec 15, 8:00–10:00 AM" },
  "4B": { from: "2026-12-17T10:30:00-05:00", to: "2026-12-17T12:30:00-05:00", label: "Thursday, Dec 17, 10:30 AM–12:30 PM" }
};

const $ = (id) => document.getElementById(id);
const fullScreenWorks = () => !!(document.documentElement.requestFullscreen && document.fullscreenEnabled);

export function startExam(user, track) {
  if (isTeacher(user)) return;   // the teacher previews practice only

  const email = user.email.toLowerCase();
  const seat = ROSTER[email] || null;            // { period, version } or null
  const ref = doc(db, "exams", user.uid);

  let rec = {};                 // the student's exams/{uid} record
  let loaded = false;
  let openClasses = {};
  let retestOn = false;
  let retestLoaded = false;
  let active = null;            // "exam" or "retest" while working on it
  let waiting = null;           // "exam" or "retest": go back in after unlocking
  let finishedNow = false;      // true once the second return of this sitting is in

  // ---------- Review window ----------
  function reviewOpen() {
    if (!seat) return false;
    if (seat.period === "Test") return true;
    const w = REVIEW_WINDOWS[seat.period];
    const now = Date.now();
    return !!w && now >= Date.parse(w.from) && now < Date.parse(w.to);
  }
  function reviewNote() {
    const w = seat && REVIEW_WINDOWS[seat.period];
    if (!w) return "Reviewing your answers isn't open right now.";
    return Date.now() < Date.parse(w.from)
      ? "You can review your answers next to the correct ones during class: " + w.label + "."
      : "Reviewing your answers was open during your exam period (" + w.label + ").";
  }

  // ---------- Reading the record ----------
  const part = (which) => rec[which] || {};
  const sub = (which, k) => !!(part(which)[k] && part(which)[k].submitted);
  const done = (which) => sub(which, "0") && sub(which, "1");
  const started = (which) => !!part(which).started;
  const scoreAt = (which, k) => (part(which)[k] && part(which)[k].score) || 0;
  const gradeOf = (which) => finalOf(scoreAt(which, "0"), scoreAt(which, "1"));
  const needsRetest = () => done("exam") && gradeOf("exam") < PASSING;
  const classOpen = () => seat ? !!openClasses[seat.period] : Object.values(openClasses).some(Boolean);

  // What the top-right button does right now (null = hidden)
  function nextStep() {
    if (!loaded) return null;
    if (needsRetest() && retestOn && !done("retest")) {
      return started("retest")
        ? { label: "CONTINUE RETEST", act: "continue", which: "retest" }
        : { label: "BEGIN RETEST", act: "begin", which: "retest" };
    }
    if (done("exam")) return { label: "SEE EXAM RESULTS", act: "results" };
    if (started("exam")) return { label: "CONTINUE EXAM", act: "continue", which: "exam" };
    if (classOpen()) return { label: "BEGIN EXAM", act: "begin", which: "exam" };
    return null;
  }

  function refreshButton() {
    const step = nextStep();
    const btn = $("btn-exam");
    btn.hidden = !step || !!active;
    if (step) btn.textContent = step.label;
  }

  // ---------- Live data ----------
  onSnapshot(ref, function (snap) {
    rec = snap.exists() ? snap.data() : {};
    loaded = true;
    if (active === "retest" && !started("retest")) retestWasReset();
    resumeCheck();
    refreshButton();
  }, function (err) { console.error(err); });

  onSnapshot(doc(db, "settings", "exam"), function (snap) {
    openClasses = (snap.exists() && snap.data().open) || {};
    refreshButton();
  }, function (err) { console.error(err); });

  onSnapshot(doc(db, "retests", email), function (snap) {
    retestOn = snap.exists() && snap.data().allowed === true;
    retestLoaded = true;
    resumeCheck();
    refreshButton();
  }, function (err) { console.error(err); retestLoaded = true; resumeCheck(); });

  // Coming back to an exam that isn't finished (a reload, another computer) means they left
  // full screen, so the screen locks until the teacher unlocks it.
  let resumeChecked = false;
  function resumeCheck() {
    if (resumeChecked || !loaded || !retestLoaded) return;
    resumeChecked = true;
    const which = started("exam") && !done("exam") ? "exam"
      : (needsRetest() && retestOn && started("retest") && !done("retest")) ? "retest" : null;
    if (!which || !fullScreenWorks()) return;
    waiting = which;
    lock();
  }

  // ---------- The top-right button ----------
  $("btn-exam").addEventListener("click", function () {
    const step = nextStep();
    if (!step) return;
    if (step.act === "results") { showResults(false); return; }
    if (step.act === "begin") { showRules(step.which); return; }
    // Continue: locked students need the teacher first
    if (rec.locked && fullScreenWorks()) { waiting = step.which; lock(); return; }
    goFullScreen().then(function () { enter(step.which); });
  });

  // ---------- "How grading works" pop-up ----------
  let rulesFor = null;
  function showRules(which) {
    rulesFor = which;
    const go = $("x-rules-go");
    if (!seat) {
      $("x-rules-title").textContent = "You're not on the exam roster";
      $("x-rules-body").innerHTML = "<p>This account (" + email + ") isn't on the list for the exam. " +
        "Tell your teacher. Make sure you signed in with your own school account.</p>";
      go.hidden = true;
      $("x-rules-cancel").textContent = "Close";
    } else {
      const retest = which === "retest";
      $("x-rules-title").textContent = retest ? "Before you begin your retest" : "Before you begin";
      $("x-rules-body").innerHTML = retest ? retestRules() : examRules();
      go.hidden = false;
      go.textContent = retest ? "Start the retest" : "Start the exam";
      $("x-rules-cancel").textContent = "Not yet";
    }
    const modal = $("x-rules");
    modal.hidden = false;
    requestAnimationFrame(function () { modal.classList.add("open"); });
    (go.hidden ? $("x-rules-cancel") : go).focus();
  }
  function closeRules() {
    const modal = $("x-rules");
    modal.classList.remove("open");
    setTimeout(function () { modal.hidden = true; }, 180);
  }
  function examRules() {
    return "<p class=\"x-first\">You'll fill in <b>2 tax returns</b>, one at a time. Each one has its own client and W-2.</p><ul>" +
      "<li>Each return is scored <b>out of 100</b> and is worth <b>50% of your grade</b>. " +
        "Your grade is the average of the two.</li>" +
      "<li>You get <b>one submit</b> per return. Check every box before you submit.</li>" +
      "<li><b>Stay in full screen</b> the whole time.</li>" +
      "<li>If you don't reach mastery, you'll have an option to retest later.</li></ul>";
  }
  function retestRules() {
    return "<p class=\"x-first\">Your retest is <b>2 new tax returns</b>, the same format as the exam.</p><ul>" +
      "<li>Each return is scored <b>out of 100</b>; your retest grade is the average of the two.</li>" +
      "<li>Your new grade is <b>70% of your retest grade plus 30% of your exam grade</b> (" + fmt(gradeOf("exam")) +
        "). It can't go above 80, and it can't lower your grade.</li>" +
      "<li>You get <b>one submit</b> per return.</li>" +
      "<li><b>Stay in full screen</b> the whole time.</li></ul>";
  }
  $("x-rules-cancel").addEventListener("click", closeRules);
  $("x-rules").addEventListener("keydown", function (e) { if (e.key === "Escape") closeRules(); });
  $("x-rules-go").addEventListener("click", function () {
    const which = rulesFor;
    closeRules();
    goFullScreen().then(function () {
      const data = { email: email, period: seat.period, version: seat.version, locked: false, lastActive: serverTimestamp() };
      data[which] = { started: true };
      track(setDoc(ref, data, { merge: true }));
      rec[which] = Object.assign({}, rec[which], { started: true });
      enter(which);
    });
  });

  // ---------- Exam mode ----------
  function pairFor(which) {
    return which === "exam" ? EXAM_CLIENTS[seat.version - 1] : RETEST_CLIENTS;
  }

  function enter(which) {
    if (!seat) return;
    active = which;
    finishedNow = false;
    refreshButton();
    try {
      window.enterExamMode(pairFor(which), makeStore(which), which === "exam" ? "Exam" : "Retest");
    } catch (err) {
      console.error("Couldn't open the exam", err);   // the lock below still applies
    }
    if (fullScreenWorks() && !document.fullscreenElement) lock("go");
  }

  // The same shape as the practice store (see app.js), saving to exams/{uid}
  function makeStore(which) {
    const progress = {};
    ["0", "1"].forEach(function (k) {
      const r = part(which)[k];
      if (r) progress[k] = {
        entries: r.entries || {}, attempts: r.submitted ? 1 : 0,
        best: r.points || 0, last: r.points || 0, total: 20, done: !!r.submitted
      };
    });
    return {
      progress: progress, isTeacher: false, tourSeen: true,
      markTourSeen: function () {}, clearEntries: function () {},
      onAllSubmitted: function () { showResults(true, which); },
      saveEntries: function (i, entries) {
        if (!started(which) || sub(which, String(i))) return Promise.resolve();   // not started: the teacher reset it
        return track(updateDoc(ref, {
          [which + "." + i + ".entries"]: entries, lastActive: serverTimestamp()
        }));
      },
      recordCheck: function (i, p) {
        if (!started(which)) return Promise.resolve();   // the teacher reset it
        const ret = { entries: p.entries, submitted: true, points: p.best, score: scoreOf(p.best), at: Date.now() };
        rec[which] = Object.assign({}, rec[which], { [String(i)]: ret });
        const saved = track(updateDoc(ref, { [which + "." + i]: ret, lastActive: serverTimestamp() }));
        if (done(which)) finish(which);
        return saved;
      }
    };
  }

  // The teacher pressed Reset retest while this student was on it: back to practice,
  // and BEGIN RETEST starts it over with blank returns.
  function retestWasReset() {
    active = null;
    waiting = null;
    finishedNow = false;
    $("x-lock").hidden = true;
    window.leaveExamMode();
    refreshButton();
  }

  function finish(which) {
    active = null;          // leaving full screen from here on is fine
    finishedNow = true;
    refreshButton();
  }

  // ---------- Results ----------
  // One supporting number: "Return 1 · 85 · 50% of your grade"
  function tile(label, value, note) {
    return '<div class="x-score"><span>' + label + "</span><b>" + value + "</b>" +
      (note ? "<small>" + note + "</small>" : "") + "</div>";
  }
  // The grade: the one big thing on the screen, with mastery said in words (not only colour)
  function hero(grade, i) {
    const pass = grade >= PASSING;
    return '<div class="x-hero x-in" style="--i:' + i + '"><span>Your grade</span><b>' + fmt(grade) + "</b>" +
      '<small>out of 100</small></div>' +
      '<p class="x-status ' + (pass ? "pass" : "below") + ' x-in" style="--i:' + (i + 1) + '">' +
      (pass ? "&#10003; Mastery reached (80 or higher)" : "Below mastery (80)") + "</p>";
  }

  function showResults(justFinished, which) {
    const hasRetest = done("retest");
    const g = gradeOf("exam");
    let html = "", title, step = 5;

    if (hasRetest) {
      const rg = gradeOf("retest");
      const raw = 0.7 * rg + 0.3 * g;
      const newGrade = retestGrade(g, rg);
      title = justFinished && which === "retest" ? "Retest complete" : "Your exam and retest";
      html += '<div class="x-col-hero">' + hero(newGrade, 1) + '</div><div class="x-col-detail">';
      html += '<div class="x-scores">' +
        '<div class="x-in" style="--i:3">' + tile("Retest grade", fmt(rg), "returns: " + scoreAt("retest", "0") + " and " + scoreAt("retest", "1") + " · counts 70%") + "</div>" +
        '<div class="x-in" style="--i:4">' + tile("Exam grade", fmt(g), "your first try · counts 30%") + "</div></div>";
      html += '<p class="x-math x-in" style="--i:5">70% × ' + fmt(rg) + " + 30% × " + fmt(g) + " = " + fmt(raw) +
        (raw > RETEST_CAP ? ", capped at 80" : Math.ceil(raw) !== raw ? ", rounded up to " + Math.ceil(raw) : "") + ".";
      if (Math.min(RETEST_CAP, Math.ceil(raw)) < g) html += " That's lower than your exam grade, so your exam grade of " + fmt(g) + " stands.";
      html += "</p></div>";
      step = 6;
    } else {
      title = justFinished ? "Exam complete" : "Your exam";
      const avg = (scoreAt("exam", "0") + scoreAt("exam", "1")) / 2;
      html += '<div class="x-col-hero">' + hero(g, 1) + '</div><div class="x-col-detail">';
      html += '<div class="x-scores">' +
        '<div class="x-in" style="--i:3">' + tile("Return 1", scoreAt("exam", "0"), "counts 50%") + "</div>" +
        '<div class="x-in" style="--i:4">' + tile("Return 2", scoreAt("exam", "1"), "counts 50%") + "</div></div>";
      html += '<p class="x-math x-in" style="--i:5">(' + scoreAt("exam", "0") + " + " + scoreAt("exam", "1") + ") ÷ 2 = " + fmt(avg) +
        (avg !== g ? ", rounded up to " + g : "") + ".</p>";
      if (g < PASSING) {
        html += '<div class="x-retest x-in" style="--i:6"><h3>What happens next: a retest</h3>' +
          "<p>Your teacher will turn it on. Then a <b>BEGIN RETEST</b> button shows at the top right of this page.</p>" +
          "<ul><li>2 new tax returns, the same format: one submit each, scored out of 100.</li>" +
          "<li>Your new grade = <b>70% of your retest grade + 30% of this grade</b>.</li>" +
          "<li>It can't go above <b>80</b>, and it can't be lower than this grade.</li></ul></div>";
        step = 7;
      }
      html += "</div>";
    }
    $("x-results-title").textContent = title;
    $("x-results-body").innerHTML = html;
    $("x-results-actions").style.setProperty("--i", step);
    // One filled button: review the latest attempt, or, outside the review window, Back to practice
    const canReview = reviewOpen();
    $("x-review-note").hidden = canReview;
    $("x-review-note").textContent = canReview ? "" : reviewNote();
    $("x-review-retest").hidden = !canReview || !hasRetest;
    $("x-review-exam").hidden = !canReview;
    $("x-review-exam").className = "btn x-big" + (hasRetest ? "" : " btn-exam");
    $("x-results-close").className = "btn x-big" + (canReview ? "" : " btn-exam");
    window.openLayer($("x-results"));
    (!canReview ? $("x-results-close") : hasRetest ? $("x-review-retest") : $("x-review-exam")).focus();
  }

  // Review: the submitted returns, view-only, with the correct answer beside each wrong box
  function review(which) {
    if (!reviewOpen()) { showResults(false); return; }
    finishedNow = false;
    window.closeLayer($("x-results"));
    window.enterExamMode(pairFor(which), makeStore(which), which === "exam" ? "Exam review" : "Retest review", true);
  }
  $("x-review-exam").addEventListener("click", function () { review("exam"); });
  $("x-review-retest").addEventListener("click", function () { review("retest"); });

  $("x-results-close").addEventListener("click", function () {
    window.closeLayer($("x-results"));
    if (finishedNow || document.body.classList.contains("real-exam")) {
      finishedNow = false;
      window.leaveExamMode();
    }
    refreshButton();
  });

  // When the review window closes, anyone still reviewing goes back to practice
  setInterval(function () {
    const reviewing = document.body.classList.contains("real-exam") && !active && !finishedNow;
    if (reviewing && !reviewOpen()) window.leaveExamMode();
  }, 30000);

  // ---------- Full screen and the lock ----------
  function goFullScreen() {
    if (!fullScreenWorks() || document.fullscreenElement) return Promise.resolve();
    return document.documentElement.requestFullscreen().catch(function () { /* the lock cover will ask again */ });
  }

  // view: "code" (needs the teacher) or "go" (unlocked, just needs full screen)
  function lock(view) {
    view = view || "code";
    if (view === "code" && !rec.locked) {
      rec.locked = true;
      track(setDoc(ref, { email: email, locked: true, lastActive: serverTimestamp() }, { merge: true }));
    }
    $("x-lock-code").hidden = view !== "code";
    $("x-lock-go").hidden = view !== "go";
    $("x-lock-title").textContent = view === "code" ? "Your exam is locked" : "Back to full screen";
    $("x-lock-msg").textContent = "";
    $("x-lock-input").value = "";
    $("x-lock").hidden = false;
    (view === "code" ? $("x-lock-input") : $("x-lock-fs")).focus();
  }

  let fsChangedAt = 0;   // macOS animates into full screen and can report a brief "switched away"
  document.addEventListener("fullscreenchange", function () {
    fsChangedAt = Date.now();
    if (document.fullscreenElement) {
      if (!$("x-lock-go").hidden) $("x-lock").hidden = true;
      return;
    }
    if (active) lock("code");
  });

  // Switching to another app, desktop, tab or window during the exam also locks it:
  // on a Mac, Cmd+Tab and swiping leave the page in full screen without the browser saying so.
  function lockIfWorking() {
    if (Date.now() - fsChangedAt < 1500) return;
    if (active && fullScreenWorks() && $("x-lock").hidden) lock("code");
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) lockIfWorking(); });
  window.addEventListener("blur", lockIfWorking);

  // Safety net: once a second, an exam that isn't in full screen gets locked,
  // even if the browser never sent the "left full screen" event.
  setInterval(function () {
    if (active && fullScreenWorks() && !document.fullscreenElement && $("x-lock").hidden) lock("code");
  }, 1000);

  $("x-lock-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if ($("x-lock-input").value.trim() !== UNLOCK_CODE) {
      $("x-lock-msg").textContent = "That's not it.";
      $("x-lock-input").select();
      return;
    }
    rec.locked = false;
    track(updateDoc(ref, { locked: false, lastActive: serverTimestamp() }));
    lock("go");
  });

  $("x-lock-fs").addEventListener("click", function () {
    goFullScreen().then(function () {
      if (!document.fullscreenElement) return;   // the browser said no: stay on the cover
      $("x-lock").hidden = true;
      if (!active && waiting) { const w = waiting; waiting = null; enter(w); }
    });
  });
}
