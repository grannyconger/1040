// teacher.js
// The teacher view: one matrix per student, 10 clients across,
// with each student's checks, scores and status. Updates live.

import {
  auth, db, isTeacher, signInWithGoogle, signInErrorMessage, signOut, onAuthStateChanged
} from "./fb.js";
import { collection, onSnapshot } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const HELP_AT = 3;     // practice: this many checks without finishing = "Needs help"
const EXAM_FROM = 5;   // clients 6 to 10 are exam format (best of 2 submits)

const summaryEl = document.getElementById("t-summary");
const listEl = document.getElementById("t-students");
const searchEl = document.getElementById("t-search");
const lockedEl = document.getElementById("t-locked");
const keyEl = document.getElementById("t-key");

let students = [];
let stopListening = null;

document.getElementById("t-signin").addEventListener("click", async function () {
  try { await signInWithGoogle(); }
  catch (err) {
    const m = signInErrorMessage(err);
    if (m) document.getElementById("t-locked-msg").textContent = m;
  }
});
document.getElementById("t-signout").addEventListener("click", async function () {
  await signOut(auth);
  location.href = "./";
});
searchEl.addEventListener("input", draw);

onAuthStateChanged(auth, function (user) {
  if (stopListening) { stopListening(); stopListening = null; }
  if (!user || !isTeacher(user)) {
    lockedEl.hidden = false;
    listEl.innerHTML = "";
    keyEl.hidden = true;
    searchEl.hidden = true;
    summaryEl.textContent = user ? "Signed in as " + user.email + "." : "";
    return;
  }
  lockedEl.hidden = true;
  keyEl.hidden = false;
  searchEl.hidden = false;
  summaryEl.textContent = "Loading students…";

  // Live: the page redraws whenever any student saves
  stopListening = onSnapshot(collection(db, "users"), function (snap) {
    students = snap.docs
      .map(function (d) { return d.data(); })
      .filter(function (s) { return s.email !== user.email.toLowerCase(); })
      .sort(function (a, b) { return lastName(a.name).localeCompare(lastName(b.name)) || a.name.localeCompare(b.name); });
    draw();
  }, function (err) {
    console.error(err);
    summaryEl.textContent = "Couldn't load students. Reload the page to try again.";
  });
});

function lastName(name) {
  const parts = (name || "").trim().split(/\s+/);
  return parts[parts.length - 1] || "";
}

// "Dec 10, 2:14 PM"
function when(ms) {
  if (!ms) return "";
  return new Date(ms).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

function esc(t) {
  return String(t).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; });
}

// done / help / work / none
function stateOf(p, i) {
  if (!p) return "none";
  if (p.done || (i >= EXAM_FROM && (p.attempts || 0) >= 2)) return "done";
  if (i < EXAM_FROM && (p.attempts || 0) >= HELP_AT) return "help";
  if (p.attempts || (p.entries && Object.values(p.entries).some(function (v) { return v; }))) return "work";
  return "none";
}
const STATE_WORDS = { done: "Done", help: "Needs help", work: "Started", none: "" };

function draw() {
  const q = searchEl.value.trim().toLowerCase();
  const shown = students.filter(function (s) {
    return !q || (s.name || "").toLowerCase().includes(q) || (s.email || "").toLowerCase().includes(q);
  });

  const n = students.length;
  summaryEl.textContent = n === 0
    ? "No students have signed in yet. Each one appears here after their first sign-in."
    : n + (n === 1 ? " student" : " students") + (q ? ", " + shown.length + " shown" : "");

  listEl.innerHTML = shown.map(matrixFor).join("");
}

function matrixFor(s) {
  const prog = s.progress || {};
  let doneN = 0, tries = 0;
  CLIENTS.forEach(function (c, i) {
    const p = prog[i];
    if (p && p.done) doneN++;
    if (p) tries += p.attempts || 0;
  });
  const last = s.lastActive && s.lastActive.toMillis ? s.lastActive.toMillis() : 0;

  // Header row: the 10 clients
  let head = '<tr><th scope="col" class="corner"></th>';
  CLIENTS.forEach(function (c, i) {
    const exam = i >= EXAM_FROM;
    head += '<th scope="col" class="' + (exam ? "exam" : "") + (i === EXAM_FROM ? " exam-first" : "") + '">' +
      (i + 1) + '<span>' + esc(c.first.split(" ")[0]) + '</span>' + (exam ? '<em>Exam</em>' : "") + '</th>';
  });
  head += "</tr>";

  // One row per measure
  function row(label, cellFn) {
    let r = '<tr><th scope="row">' + label + "</th>";
    CLIENTS.forEach(function (c, i) {
      const p = prog[i];
      r += '<td class="s-' + stateOf(p, i) + (i === EXAM_FROM ? " exam-first" : "") + '">' + cellFn(p, i) + "</td>";
    });
    return r + "</tr>";
  }

  const body =
    row("Status", function (p, i) {
      if (i >= EXAM_FROM && stateOf(p, i) === "done") return "Final " + p.best + "/" + p.total;
      return STATE_WORDS[stateOf(p, i)];
    }) +
    row("Checks", function (p, i) {
      if (!p || !p.attempts) return "";
      return i >= EXAM_FROM ? p.attempts + " of 2" : p.attempts;
    }) +
    row("Scores in order", function (p) {
      if (!p || !p.history || !p.history.length) return "";
      return p.history.map(function (h) {
        return '<span class="sc" title="' + esc(when(h.at)) + '">' + h.right + "</span>";
      }).join(" ");
    }) +
    row("Best", function (p) { return p && p.attempts ? p.best + "/" + p.total : ""; }) +
    row("Last check", function (p) {
      if (!p || !p.history || !p.history.length) return "";
      return esc(when(p.history[p.history.length - 1].at));
    });

  return '<section class="student">' +
    '<header class="s-head">' +
      '<h2>' + esc(s.name || s.email) + '</h2>' +
      '<span class="s-email">' + esc(s.email) + '</span>' +
      '<span class="s-stat"><b>' + doneN + "</b> of " + CLIENTS.length + " done</span>" +
      '<span class="s-stat"><b>' + tries + "</b> checks</span>" +
      '<span class="s-stat">Last active ' + (last ? esc(when(last)) : "never") + "</span>" +
    "</header>" +
    '<div class="s-scroll"><table class="matrix"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>" +
  "</section>";
}
