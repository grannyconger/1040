// exam-dash.js
// The teacher's exam dashboard: a switch per class to open the exam, and one row per
// rostered student with both returns, the grade, the full-screen lock, and the retest switch.
// Updates live. Data shapes are described at the top of exam.js.

import {
  auth, db, isTeacher, signInWithGoogle, signInErrorMessage, onAuthStateChanged
} from "./fb.js";
import {
  collection, doc, onSnapshot, setDoc
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";
import { finalOf, retestGrade, fmt } from "./exam-grade.js";

const CLASSES = ["2B", "4B", "Test"];
const PASSING = 80;
const $ = (id) => document.getElementById(id);

let exams = {};      // email -> exams record
let names = {};      // email -> name (from the practice sign-in)
let open = {};       // period -> bool
let retests = {};    // email -> bool
let stops = [];

$("d-signin").addEventListener("click", async function () {
  try { await signInWithGoogle(); }
  catch (err) { const m = signInErrorMessage(err); if (m) $("d-locked-msg").textContent = m; }
});

onAuthStateChanged(auth, function (user) {
  stops.forEach(function (s) { s(); });
  stops = [];
  const ok = user && isTeacher(user);
  $("d-locked").hidden = ok;
  $("d-switches").hidden = !ok;
  $("d-key").hidden = !ok;
  if (!ok) {
    $("d-classes").innerHTML = "";
    $("d-summary").textContent = user ? "Signed in as " + user.email + "." : "";
    return;
  }
  $("d-summary").textContent = "Loading…";
  const fail = function (err) { console.error(err); $("d-summary").textContent = "Couldn't load. Reload the page to try again."; };
  stops.push(onSnapshot(collection(db, "exams"), function (snap) {
    exams = {};
    snap.docs.forEach(function (d) { const x = d.data(); if (x.email) exams[x.email] = x; });
    draw();
  }, fail));
  stops.push(onSnapshot(collection(db, "users"), function (snap) {
    names = {};
    snap.docs.forEach(function (d) { const x = d.data(); if (x.email) names[x.email] = x.name; });
    draw();
  }, fail));
  stops.push(onSnapshot(doc(db, "settings", "exam"), function (snap) {
    open = (snap.exists() && snap.data().open) || {};
    draw();
  }, fail));
  stops.push(onSnapshot(collection(db, "retests"), function (snap) {
    retests = {};
    snap.docs.forEach(function (d) { retests[d.id] = d.data().allowed === true; });
    draw();
  }, fail));
});

function esc(t) {
  return String(t).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; });
}

// One return's cell: submitted (score), working, or not started
function cell(rec, which, k) {
  const part = (rec && rec[which]) || {};
  const r = part[k];
  if (r && r.submitted) return '<td class="c-done">' + r.score + "</td>";
  const typed = r && r.entries && Object.values(r.entries).some(function (v) { return v; });
  if (part.started && (typed || k === "0")) return '<td class="c-work"><span>Working</span></td>';
  return '<td class="c-none">–</td>';
}
function done(rec, which) {
  const p = (rec && rec[which]) || {};
  return !!(p["0"] && p["0"].submitted && p["1"] && p["1"].submitted);
}
function gradeOf(rec, which) { return finalOf(rec[which]["0"].score, rec[which]["1"].score); }

function draw() {
  drawSwitches();
  const rows = Object.keys(ROSTER).map(function (email) {
    return Object.assign({ email: email }, ROSTER[email]);
  });
  let finished = 0;
  const html = CLASSES.map(function (period) {
    const kids = rows.filter(function (r) { return r.period === period; })
      .sort(function (a, b) { return a.version - b.version; });
    const doneN = kids.filter(function (r) { return done(exams[r.email], "exam"); }).length;
    finished += doneN;
    return '<section class="d-class"><h2>' + esc(period) +
      "<span>" + doneN + " of " + kids.length + " finished both returns · exam " + (open[period] ? "OPEN" : "closed") + "</span></h2>" +
      '<table class="d-table"><thead><tr>' +
      "<th>Student</th><th>Version</th><th>Return 1</th><th>Return 2</th><th>Grade</th><th>Full screen</th>" +
      '<th class="split">Retest</th><th>Retest 1</th><th>Retest 2</th><th>New grade</th>' +
      "</tr></thead><tbody>" + kids.map(rowFor).join("") + "</tbody></table></section>";
  }).join("");
  $("d-classes").innerHTML = html;
  $("d-summary").textContent = finished + " of " + rows.length + " students have finished both returns.";
  document.querySelectorAll(".d-retest").forEach(function (b) {
    b.addEventListener("click", function () {
      const email = b.dataset.email;
      setDoc(doc(db, "retests", email), { allowed: !retests[email] }).catch(function (err) {
        console.error(err); alertRow(b, "Didn't save");
      });
    });
  });
}

function alertRow(b, text) { b.textContent = text; }

function rowFor(r) {
  const rec = exams[r.email];
  const name = names[r.email] || r.email.split("@")[0];
  const examDone = done(rec, "exam");
  const g = examDone ? gradeOf(rec, "exam") : null;
  const low = g !== null && g < PASSING;
  const on = !!retests[r.email];
  const retestDone = done(rec, "retest");

  let html = '<tr><td class="who"><b>' + esc(name) + "</b><small>" + esc(r.email) + "</small></td>" +
    '<td class="num">' + r.version + "</td>" +
    cell(rec, "exam", "0") + cell(rec, "exam", "1") +
    '<td class="num' + (low ? " low" : "") + '">' + (g === null ? "" : fmt(g)) + "</td>" +
    "<td>" + (rec && rec.locked ? '<b class="d-lock-badge">LOCKED</b>' : "") + "</td>";

  // Retest switch: only for a finished exam under 80
  const can = examDone && low;
  html += '<td class="split"><button class="d-retest" data-email="' + esc(r.email) + '" aria-pressed="' + on + '"' +
    (can || on ? "" : " disabled") + ">" + (on ? "Retest ON" : can ? "Turn on retest" : "Not needed") + "</button></td>";
  html += (on || retestDone ? cell(rec, "retest", "0") + cell(rec, "retest", "1") : "<td></td><td></td>");
  html += '<td class="num">' + (retestDone ? fmt(retestGrade(g, gradeOf(rec, "retest"))) : "") + "</td></tr>";
  return html;
}

function drawSwitches() {
  const box = $("d-switches");
  if (box.childElementCount !== CLASSES.length) {
    box.innerHTML = CLASSES.map(function (p) {
      return '<button class="d-switch" role="switch" data-period="' + p + '" aria-checked="false">' +
        '<span class="track" aria-hidden="true"></span><span><span class="lbl"></span><small></small></span></button>';
    }).join("");
    box.querySelectorAll(".d-switch").forEach(function (b) {
      b.addEventListener("click", function () {
        const p = b.dataset.period;
        const next = Object.assign({}, open, { [p]: !open[p] });
        b.disabled = true;
        setDoc(doc(db, "settings", "exam"), { open: next }, { merge: true })
          .catch(function (err) { console.error(err); b.querySelector("small").textContent = "Didn't save. Try again."; })
          .finally(function () { b.disabled = false; });
      });
    });
  }
  box.querySelectorAll(".d-switch").forEach(function (b) {
    const p = b.dataset.period;
    const on = !!open[p];
    b.setAttribute("aria-checked", String(on));
    b.querySelector(".lbl").textContent = (p === "Test" ? "Test account" : p) + " exam: " + (on ? "OPEN" : "Closed");
    b.querySelector("small").textContent = on ? "Students see BEGIN EXAM. Click to close." : "Click to open for this class.";
  });
}
