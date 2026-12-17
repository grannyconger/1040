// app.js
// This file makes the page work:
//   1. Draws the client buttons, the W-2 and the 1040 lines
//   2. Checks the student's answers when they click "Check my work"
//      and saves each attempt to the student's account (through main.js)
//   3. Shows the answers in red when they click "Show answers" (teacher only)
//   4. Runs clients 6 to 10 in exam format (2 submits, best score counts, no hints)

// ---------- Settings ----------
const STANDARD_DEDUCTION = 16100;   // 2026, Single
const EXAM_FROM = 5;                // clients 6 to 10 (index 5 and up) use the exam format
const MAX_SUBMITS = 2;              // exam format: submits allowed per client

// Which client is showing right now (0 = the first one)
let current = 0;

// The clients on screen: the 10 practice clients, or during the exam, one student's 2 returns.
// examMode is null in practice, or { label: "Exam" | "Retest" } (see enterExamMode below).
let clients = CLIENTS;
let examMode = null;
let practiceStore = null;
let practiceCurrent = 0;
// Submits allowed per exam-format client: 2 on practice clients 6 to 10, 1 on the real exam
function submitsAllowed() { return examMode ? 1 : MAX_SUBMITS; }


// ---------- The lines on the 1040 ----------
// Each line has a number, a label, and a "kind":
//   "input" = the student types here
//   "given" = filled in for the student (Line 24)
//   "off"   = grayed out, not used in this class
//   "section" = a heading like "Income"
// "step" is the little colored tag (Copy, Subtract, Compare, Answer).

const PAGE1_LINES = [
  { kind: "section", label: "Income" },
  { num: "1a", label: "Total amount from Form(s) W-2, box 1", kind: "input", step: "copy" },
  { num: "1b", label: "Household employee wages not reported on Form(s) W-2", kind: "off" },
  { num: "1c", label: "Tip income not reported on line 1a", kind: "off" },
  { num: "1d", label: "Medicaid waiver payments not reported on Form(s) W-2", kind: "off" },
  { num: "1e", label: "Taxable dependent care benefits from Form 2441", kind: "off" },
  { num: "1z", label: "Add lines 1a through 1h", kind: "off" },
  { num: "2b", label: "Taxable interest", kind: "off" },
  { num: "3b", label: "Ordinary dividends", kind: "off" },
  { num: "4b", label: "IRA distributions, taxable amount", kind: "off" },
  { num: "5b", label: "Pensions and annuities, taxable amount", kind: "off" },
  { num: "6b", label: "Social security benefits, taxable amount", kind: "off" },
  { num: "7",  label: "Capital gain or (loss)", kind: "off" },
  { num: "8",  label: "Additional income from Schedule 1", kind: "off" },
  { num: "9",  label: "This is your total income", kind: "off" },
  { num: "10", label: "Adjustments to income from Schedule 1", kind: "off" },
  { num: "11", label: "This is your adjusted gross income", kind: "off" },
  { num: "12", label: "Standard deduction or itemized deductions", kind: "input", step: "subtract" },
  { num: "13", label: "Qualified business income deduction", kind: "off" },
  { num: "14", label: "Add lines 12 and 13", kind: "off" },
  { num: "15", label: "Taxable income. Subtract line 12 from line 1a. If zero or less, enter 0", kind: "input", step: "subtract" }
];

const PAGE2_LINES = [
  { kind: "section", label: "Tax and Credits" },
  { num: "16", label: "Tax", kind: "off" },
  { num: "17", label: "Amount from Schedule 2, line 3", kind: "off" },
  { num: "18", label: "Add lines 16 and 17", kind: "off" },
  { num: "19", label: "Child tax credit or credit for other dependents", kind: "off" },
  { num: "20", label: "Amount from Schedule 3, line 8", kind: "off" },
  { num: "21", label: "Add lines 19 and 20", kind: "off" },
  { num: "22", label: "Subtract line 21 from line 18", kind: "off" },
  { num: "23", label: "Other taxes from Schedule 2, line 21", kind: "off" },
  { num: "24", label: "This is your total tax (given)", kind: "given", step: "compare" },
  { kind: "section", label: "Payments" },
  { num: "25a", label: "Federal income tax withheld from Form(s) W-2", kind: "input", step: "copy" },
  { num: "25b", label: "Federal income tax withheld from Form(s) 1099", kind: "off" },
  { num: "25c", label: "Federal income tax withheld from other forms", kind: "off" },
  { num: "26", label: "2026 estimated tax payments", kind: "off" },
  { num: "27", label: "Earned income credit (EIC)", kind: "off" },
  { num: "28", label: "Additional child tax credit", kind: "off" },
  { num: "29", label: "American opportunity credit from Form 8863", kind: "off" },
  { num: "33", label: "These are your total payments", kind: "off" },
  { kind: "section", label: "Refund" },
  { num: "34", label: "If line 25a is more than line 24, subtract line 24 from line 25a. This is the amount you overpaid", kind: "input", step: "answer" },
  { num: "35a", label: "Amount of line 34 you want refunded to you", kind: "off" },
  { num: "36", label: "Amount of line 34 you want applied to your 2027 estimated tax", kind: "off" },
  { kind: "section", label: "Amount You Owe" },
  { num: "37", label: "If line 24 is more than line 25a, subtract line 25a from line 24. This is the amount you owe", kind: "input", step: "answer" },
  { num: "38", label: "Estimated tax penalty", kind: "off" }
];

// Words shown on the little step tags
const STEP_NAMES = { copy: "Copy", subtract: "Subtract", compare: "Compare", answer: "Answer" };


// ---------- Small helper functions ----------

// Turn 1215.2 into "1,215.20" (the way money looks on a W-2)
function money(n) {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Turn 19600 into "19,600" (whole dollars, the way the 1040 wants it)
function dollars(n) {
  return n.toLocaleString("en-US");
}

// Make text easy to compare: lowercase, no periods/commas/#, single spaces
function tidy(text) {
  return text.toLowerCase().replace(/[.,#]/g, "").replace(/\s+/g, " ").trim();
}

// Read a number a student typed. Commas, $ signs and cents are all allowed:
// "19600", "19,600" and "$19,600.00" are the same number.
// Returns a number, null if empty, or "bad" if it isn't a number at all.
function readNumber(text) {
  const t = text.replace(/[$,\s]/g, "");     // remove $ signs, commas, spaces
  if (t === "") return null;
  if (!/^-?(\d+(\.\d*)?|\.\d+)$/.test(t)) return "bad";
  return Math.round(Number(t) * 100) / 100;  // keep cents exact
}

// Social security numbers: "512XXXXXX" and "512-XX-XXXX" both count.
// Strip the dashes and spaces to compare, and add the dashes back for display.
function ssnCore(text) {
  return text.replace(/[\s-]/g, "").toUpperCase();
}
function formatSsn(text) {
  const core = ssnCore(text);
  if (core.length !== 9) return text.trim();
  return core.slice(0, 3) + "-" + core.slice(3, 5) + "-" + core.slice(5);
}


// ---------- Work out the correct answers for a client ----------
function answersFor(c) {
  const line15 = Math.max(0, c.box1 - STANDARD_DEDUCTION);
  let line34 = null;   // null means "leave blank"
  let line37 = null;
  if (c.box2 > c.line24) line34 = c.box2 - c.line24;
  if (c.line24 > c.box2) line37 = c.line24 - c.box2;
  return {
    "1a": c.box1,
    "12": STANDARD_DEDUCTION,
    "15": line15,
    "25a": c.box2,
    "34": line34,
    "37": line37
  };
}



// ---------- The scoring rubric: 20 points, the same for every client ----------
// Each item is all or nothing: every box in it must be right to earn its points.
// The money lines are worth the most, because the tax math is the skill.
const RUBRIC = [
  { name: "Name",                       pts: 1, boxes: ["first", "last"] },
  { name: "Social security number",     pts: 1, boxes: ["ssn"] },
  { name: "Street and apt. no.",        pts: 1, boxes: ["address", "apt"] },
  { name: "City, state, ZIP",           pts: 1, boxes: ["city", "state", "zip"] },
  { name: "Filing status",              pts: 1, boxes: ["status"] },
  { name: "Digital assets",             pts: 1, boxes: ["digital"] },
  { name: "Dependent box",              pts: 1, boxes: ["dep"] },
  { name: "Line 1a",                    pts: 2, boxes: ["1a"] },
  { name: "Line 12",                    pts: 2, boxes: ["12"] },
  { name: "Line 15",                    pts: 3, boxes: ["15"] },
  { name: "Line 25a",                   pts: 2, boxes: ["25a"] },
  { name: "Refund or amount you owe",   pts: 4, boxes: ["34", "37"] }
];
const MAX_POINTS = RUBRIC.reduce(function (sum, item) { return sum + item.pts; }, 0);   // 20


// ---------- Saving work to the student's account ----------
// main.js signs the student in, loads their saved progress from Firestore,
// then calls startPractice(store). The store saves back to Firestore:
//   store.progress                 { "0": { entries, done, attempts, best, last, total, history }, ... }
//   store.lastClient               the client they were last working on
//   store.tourSeen                 true once they've finished or skipped the tour
//   store.isTeacher                the teacher sees "Show answers"
//   store.saveEntries(i, entries)  saves what's typed for client i
//   store.recordCheck(i, p, try)   saves one check or submit for client i
//   store.clearEntries(i)          erases what's typed for client i
//   store.markTourSeen()           remembers the tour was shown
let store = null;

function progressFor(i) {
  if (!store.progress[i]) store.progress[i] = {};
  return store.progress[i];
}
function isExam(i) { return !!examMode || i >= EXAM_FROM; }
// Done = practice client with all 20 points, or exam client that's finished (perfect, or out of submits)
function isDone(i) {
  const p = store.progress[i];
  if (!p) return false;
  // Exam format also counts as done once the submits are used up
  return !!p.done || (isExam(i) && (p.attempts || 0) >= submitsAllowed());
}
// An exam client that's finished can't be changed
function isLocked(i) { return isExam(i) && isDone(i); }
function doneCount() {
  let n = 0;
  clients.forEach(function (c, i) { if (isDone(i)) n++; });
  return n;
}
function firstName(i) { return clients[i].first.split(" ")[0]; }

// Read everything the student has entered on the form right now
function readEntries() {
  const e = {};
  document.querySelectorAll(".f-grid input[data-field]").forEach(function (inp) { e[inp.id] = inp.value; });
  document.querySelectorAll(".f-lines input[data-line]").forEach(function (inp) { e["line-" + inp.dataset.line] = inp.value; });
  const status = document.querySelector("input[name=status]:checked");
  const digital = document.querySelector("input[name=digital]:checked");
  e.status = status ? status.value : "";
  e.digital = digital ? digital.value : "";
  e.dep = document.getElementById("dep-you").checked;
  return e;
}

// Put saved entries back on the form
function fillEntries(e) {
  document.querySelectorAll(".f-grid input[data-field]").forEach(function (inp) { inp.value = e[inp.id] || ""; });
  document.querySelectorAll(".f-lines input[data-line]").forEach(function (inp) { inp.value = e["line-" + inp.dataset.line] || ""; });
  document.querySelectorAll("input[name=status]").forEach(function (r) { r.checked = r.value === e.status; });
  document.querySelectorAll("input[name=digital]").forEach(function (r) { r.checked = r.value === e.digital; });
  document.getElementById("dep-you").checked = !!e.dep;
}

let saveTimer = null;
let saveFor = null;     // which client is waiting to be saved

function saveCurrent() {
  if (isLocked(current)) return;
  progressFor(current).entries = readEntries();
  if (saveFor !== null && saveFor !== current) flushSave();
  saveFor = current;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flushSave, 700);
}

// Save right now anything still waiting
function flushSave() {
  clearTimeout(saveTimer);
  if (saveFor === null) return;
  const i = saveFor;
  saveFor = null;
  store.saveEntries(i, progressFor(i).entries);
}


// ---------- Draw the client buttons ----------
// Practice clients 1 to 5, then a labeled group for the exam-format clients 6 to 10.
// A finished client turns solid green.
function drawTabs() {
  const nav = document.getElementById("client-tabs");
  nav.innerHTML = "";
  if (examMode) { drawExamTabs(nav); return; }
  clients.forEach(function (c, i) {
    if (i === EXAM_FROM) {
      const label = document.createElement("span");
      label.className = "tab-group-label";
      label.textContent = "Exam";
      nav.appendChild(label);
    }
    const b = document.createElement("button");
    const p = store.progress[i] || {};
    b.className = "tab" + (isExam(i) ? " exam" : "") + (isDone(i) ? " done" : "") + (i === current ? " active" : "");
    if (i === current) b.setAttribute("aria-current", "true");
    const text = (i + 1) + ". " + firstName(i);
    if (isExam(i) && isDone(i)) b.title = "Final score: " + p.best + " of " + MAX_POINTS;
    b.innerHTML = (isDone(i) ? '<span class="done-mark" aria-hidden="true">&#10003;</span>' : "") + text +
      (isDone(i) ? '<span class="sr-only"> (done)</span>' : "");
    b.addEventListener("click", function () {
      if (i === current) return;
      current = i;
      showClient();
    });
    nav.appendChild(b);
  });
  // "3 of 10 done", beside the title
  document.getElementById("progress").textContent =
    doneCount() > 0 ? doneCount() + " of " + clients.length + " done" : "";
}


// Exam: "Return 1" and "Return 2". Return 2 opens once Return 1 is submitted.
function drawExamTabs(nav) {
  const label = document.createElement("span");
  label.className = "tab-group-label";
  label.textContent = examMode.label;
  nav.appendChild(label);
  clients.forEach(function (c, i) {
    const b = document.createElement("button");
    const p = store.progress[i] || {};
    const open = i === 0 || isDone(0);
    b.className = "tab exam" + (isDone(i) ? " done" : "") + (i === current ? " active" : "");
    if (i === current) b.setAttribute("aria-current", "true");
    b.disabled = !open;
    if (!open) b.title = "Opens after you submit Return 1";
    if (isDone(i)) b.title = "Submitted: " + (p.best * 5) + " of 100";
    b.innerHTML = (isDone(i) ? '<span class="done-mark" aria-hidden="true">&#10003;</span>' : "") + "Return " + (i + 1) +
      (isDone(i) ? '<span class="sr-only"> (submitted)</span>' : "");
    b.addEventListener("click", function () {
      if (i === current || !open) return;
      current = i;
      showClient();
    });
    nav.appendChild(b);
  });
  document.getElementById("progress").textContent = "";
}


// ---------- Draw the W-2 ----------
function drawW2(c) {
  // Box 12 and box 13 only matter for clients with a 401(k)
  const box12 = c.box12 ? c.box12.code + " &nbsp; " + money(c.box12.amount) : "";
  const retire = c.box12 ? "&#9746;" : "&#9744;";   // checked box or empty box
  const aptText = c.apt ? ", Apt " + c.apt : "";

  document.getElementById("w2").innerHTML = `
    <div class="w2">
      <div class="w2-head">
        <div><b>Form W-2</b> Wage and Tax Statement</div>
        <div class="w2-year">2026</div>
        <div class="w2-copy">Copy B. To be filed with employee's federal tax return. Practice copy.</div>
      </div>
      <div class="w2-grid">
        <div class="w2-left">
          <div class="bx"><span>a</span> Employee's social security number<b>${c.ssn}</b></div>
          <div class="bx"><span>b</span> Employer identification number (EIN)<b>${c.ein}</b></div>
          <div class="bx tall"><span>c</span> Employer's name, address, and ZIP code
            <b>${c.employer}<br>${c.employerAddress}<br>${c.employerCity}</b></div>
          <div class="bx"><span>d</span> Control number<b>&nbsp;</b></div>
          <div class="bx tall"><span>e</span> Employee's name &nbsp; <span>f</span> Employee's address and ZIP code
            <b>${c.first} ${c.last}<br>${c.address}${aptText}<br>${c.city}, ${c.state} ${c.zip}</b></div>
        </div>
        <div class="w2-right">
          <div class="bx"><span>1</span> Wages, tips, other compensation<b>${money(c.box1)}</b></div>
          <div class="bx"><span>2</span> Federal income tax withheld<b>${money(c.box2)}</b></div>
          <div class="bx"><span>3</span> Social security wages<b>${money(c.box3)}</b></div>
          <div class="bx"><span>4</span> Social security tax withheld<b>${money(c.box4)}</b></div>
          <div class="bx"><span>5</span> Medicare wages and tips<b>${money(c.box5)}</b></div>
          <div class="bx"><span>6</span> Medicare tax withheld<b>${money(c.box6)}</b></div>
          <div class="bx"><span>7</span> Social security tips<b>&nbsp;</b></div>
          <div class="bx"><span>8</span> Allocated tips<b>&nbsp;</b></div>
          <div class="bx"><span>9</span><b>&nbsp;</b></div>
          <div class="bx"><span>10</span> Dependent care benefits<b>&nbsp;</b></div>
          <div class="bx"><span>11</span> Nonqualified plans<b>&nbsp;</b></div>
          <div class="bx"><span>12a</span> Code &nbsp; See instructions<b>${box12 || "&nbsp;"}</b></div>
          <div class="bx"><span>13</span> Retirement plan <b class="check">${retire}</b></div>
          <div class="bx"><span>14</span> Other<b>&nbsp;</b></div>
        </div>
      </div>
      <div class="w2-state">
        <div class="bx"><span>15</span> State &nbsp; Employer's state ID<b>SC &nbsp; ${c.ein.replace("-", "")}</b></div>
        <div class="bx"><span>16</span> State wages<b>${money(c.box1)}</b></div>
        <div class="bx"><span>17</span> State income tax<b>${money(c.box17)}</b></div>
        <div class="bx"><span>18</span> Local wages<b>&nbsp;</b></div>
        <div class="bx"><span>19</span> Local income tax<b>&nbsp;</b></div>
        <div class="bx"><span>20</span> Locality name<b>&nbsp;</b></div>
      </div>
    </div>`;
}


// ---------- Draw the 1040 lines ----------
function drawLines(list, boxId, c) {
  const box = document.getElementById(boxId);
  box.innerHTML = "";

  list.forEach(function (line) {
    const row = document.createElement("div");

    // Section headings like "Income"
    if (line.kind === "section") {
      row.className = "f-section-head";
      row.textContent = line.label;
      box.appendChild(row);
      return;
    }

    row.className = "f-line " + line.kind;

    // The little step tag (or an empty space so things line up)
    const tag = line.step
      ? `<span class="tag tag-${line.step}">${STEP_NAMES[line.step]}</span>`
      : `<span class="tag-space"></span>`;

    // The box on the right side of the line
    let field;
    if (line.kind === "input") {
      field = `<input class="amount" data-line="${line.num}" autocomplete="off">`;
    } else if (line.kind === "given") {
      field = `<input class="amount" value="${dollars(c.line24)}" readonly>`;
    } else {
      field = `<input class="amount" disabled>`;
    }

    row.innerHTML = `
      ${tag}
      <span class="num">${line.num}</span>
      <span class="label">${line.label}</span>
      <span class="boxnum">${line.num}</span>
      ${field}
      <span class="hint" data-hint="${line.num}"></span>`;
    box.appendChild(row);
  });
}

// Keep the "Standard Deduction for Single" box level with line 12
function alignDeductionBox() {
  const row = document.querySelector('#page1-lines input[data-line="12"]');
  const sidebar = document.querySelector(".f-page .f-sidebar");
  const sd = sidebar && sidebar.querySelector(".sd-box");
  if (!row || !sd) return;
  const top = row.closest(".f-line").getBoundingClientRect().top - sidebar.getBoundingClientRect().top;
  sd.style.top = Math.max(0, top) + "px";
}


// ---------- Show a client (called when a client button is clicked) ----------
function showClient() {
  flushSave();
  const c = clients[current];
  const exam = isExam(current);

  document.body.classList.toggle("exam-mode", exam);
  document.body.classList.toggle("real-exam", !!examMode);
  drawTabs();
  document.getElementById("client-name").textContent =
    (examMode ? "Return " : "Client ") + (current + 1) + ": " + c.first + ". " + c.last + ", age " + c.age;
  document.getElementById("exam-note").textContent = examMode
    ? examMode.label + ": one submit, scored out of 100. After you submit, wrong boxes get an orange outline."
    : "Exam format: 2 submits, your best score counts, and wrong boxes get an outline but no hint.";
  document.getElementById("client-story").textContent = c.story;
  document.getElementById("exam-note").hidden = !exam || !!examMode;
  document.getElementById("btn-exam-exit").hidden = !(examMode && examMode.review);
  drawW2(c);
  drawLines(PAGE1_LINES, "page1-lines", c);
  drawLines(PAGE2_LINES, "page2-lines", c);
  alignDeductionBox();
  disarmStartOver();
  if (submitArmed) disarmSubmit();
  clearMarks();
  fillEntries(progressFor(current).entries || {});   // bring back this client's saved work
  setLocked(isLocked(current));
  updateCheckButton();

  // A finished exam client shows its final marks and score again
  if (isLocked(current)) {
    const g = grade();
    showMarks(g, false);
    if (examMode) redAnswers(g);
    showScore(examMode ? examMessage(progressFor(current)) : finalMessage(progressFor(current)), "score-final", true);
  } else if (exam && !examMode && !(progressFor(current).attempts) && !tourRunning()) {
    showExamIntro();
  }
}

// Turn the form's inputs on or off (a finished exam client is read-only).
// Read-only, not disabled: Chrome takes boxes that become disabled right after a save as a
// submitted address form and pops up "Save address?", which steals focus and locks the exam.
function setLocked(locked) {
  document.querySelectorAll(".f-grid input[data-field], .f-lines input[data-line], input[name=status], input[name=digital], #dep-you")
    .forEach(function (inp) {
      inp.disabled = false;
      inp.readOnly = locked;                       // text boxes (radios and checkboxes are guarded below)
      inp.classList.toggle("is-locked", locked);
      if (locked) inp.setAttribute("aria-readonly", "true"); else inp.removeAttribute("aria-readonly");
    });
  document.getElementById("btn-clear").hidden = locked;
}
// readOnly doesn't stop radios and checkboxes, so a locked one ignores clicks (and Space)
document.addEventListener("click", function (e) {
  const t = e.target;
  if (t instanceof HTMLInputElement && (t.type === "radio" || t.type === "checkbox") && t.classList.contains("is-locked")) {
    e.preventDefault();
  }
}, true);

// "Check my work" for practice; "Submit (1 of 2)" for exam format
function updateCheckButton() {
  const btn = document.getElementById("btn-check");
  btn.hidden = !!(examMode && (examMode.review || isLocked(current)));   // nothing to submit on a submitted return
  const p = progressFor(current);
  if (!isExam(current)) {
    btn.textContent = "Check my work";
    btn.disabled = false;
  } else if (isLocked(current)) {
    btn.textContent = "Submitted";
    btn.disabled = true;
  } else if (examMode) {
    btn.textContent = "Submit Return " + (current + 1);
    btn.disabled = false;
  } else {
    btn.textContent = "Submit (" + ((p.attempts || 0) + 1) + " of " + MAX_SUBMITS + ")";
    btn.disabled = false;
  }
}


// ---------- "Start over": erase this client's work ----------
// It takes two clicks, so one slip of the mouse can't erase everything.
// Scores already earned are kept.
let armTimer = null;

function startOver() {
  const btn = document.getElementById("btn-clear");
  if (!btn.classList.contains("armed")) {
    btn.classList.add("armed");
    btn.textContent = "Erase " + firstName(current) + "'s answers? Click again";
    armTimer = setTimeout(disarmStartOver, 4000);
    return;
  }
  disarmStartOver();
  if (saveFor === current) { clearTimeout(saveTimer); saveFor = null; }
  progressFor(current).entries = {};
  store.clearEntries(current);
  fillEntries({});
  clearMarks();
}

function disarmStartOver() {
  clearTimeout(armTimer);
  const btn = document.getElementById("btn-clear");
  btn.classList.remove("armed");
  btn.textContent = "Start over";
}

// Remove all green checks, orange hints and red answers
function clearMarks() {
  document.querySelectorAll(".ok, .fix").forEach(function (el) {
    el.classList.remove("ok", "fix");
  });
  document.querySelectorAll(".hint, .answer").forEach(function (el) {
    if (el.classList.contains("answer")) el.remove();
    else el.textContent = "";
  });
  document.getElementById("score").hidden = true;
}

// Make (or find) a hint spot right after a header field
function hintAfter(el) {
  let h = el.parentElement.querySelector(".hint");
  if (!h) {
    h = document.createElement("span");
    h.className = "hint";
    el.parentElement.appendChild(h);
  }
  return h;
}


// ---------- Grade the form (does not change anything on screen) ----------
// Returns every box with right/wrong and a hint, plus the rubric points.
function grade() {
  const c = clients[current];
  const ans = answersFor(c);
  const box = {};

  // Header text boxes
  const headerChecks = [
    { key: "first",   id: "h-first",   want: c.first,   tip: "Copy the first name and middle initial from W-2 Box e." },
    { key: "last",    id: "h-last",    want: c.last,    tip: "Copy the last name from W-2 Box e." },
    { key: "ssn",     id: "h-ssn",     want: c.ssn,     tip: "Copy the number from W-2 Box a." },
    { key: "address", id: "h-address", want: c.address, tip: "Copy the street address from W-2 Box f." },
    { key: "apt",     id: "h-apt",     want: c.apt,     tip: c.apt ? "Look for the Apt number in W-2 Box f." : "This client has no apartment number. Leave it blank." },
    { key: "city",    id: "h-city",    want: c.city,    tip: "Copy the city from W-2 Box f." },
    { key: "state",   id: "h-state",   want: c.state,   tip: "Use the 2-letter state code from W-2 Box f." },
    { key: "zip",     id: "h-zip",     want: c.zip,     tip: "Copy the ZIP code from W-2 Box f." }
  ];
  headerChecks.forEach(function (h) {
    const inp = document.getElementById(h.id);
    let ok;
    if (h.key === "ssn") {
      ok = ssnCore(inp.value) === ssnCore(h.want);                // dashes optional
    } else {
      let typed = tidy(inp.value);
      if (h.key === "apt") typed = typed.replace(/^apt ?/, "");   // "Apt 3" and "3" both count
      ok = typed === tidy(h.want);
    }
    box[h.key] = { ok: ok, el: inp, hintEl: hintAfter(inp), msg: h.tip };
  });

  // Filing status: should be Single
  const status = document.querySelector("input[name=status]:checked");
  box.status = { ok: status !== null && status.value === "single", el: document.getElementById("h-status"),
    hintEl: hintAfter(document.querySelector("#h-status label:last-of-type")), msg: "Every client in this practice files Single." };

  // Digital assets: should be No
  const digital = document.querySelector("input[name=digital]:checked");
  box.digital = { ok: digital !== null && digital.value === "no", el: document.getElementById("h-digital"),
    hintEl: hintAfter(document.querySelector("#h-digital label:last-of-type")), msg: "Read the story card. No one here has digital assets." };

  // Dependent checkbox: comes from the story
  box.dep = { ok: document.getElementById("dep-you").checked === c.dependent, el: document.getElementById("h-dependent"),
    hintEl: hintAfter(document.getElementById("dep-you")), msg: "Read the story again. Do the parents claim this person?" };

  // The money lines
  Object.keys(ans).forEach(function (lineNum) {
    const inp = document.querySelector(`input[data-line="${lineNum}"]`);
    const want = ans[lineNum];
    const got = readNumber(inp.value);
    let ok, msg;
    if (got === "bad") { ok = false; msg = "Type a number, like 19,600."; }
    else if (want === null) { ok = (got === null || got === 0); msg = "Leave this blank. Compare Line 25a and Line 24. Which is bigger?"; }
    else { ok = (got === want); msg = hintFor(lineNum, got, c); }
    box[lineNum] = { ok: ok, el: inp, hintEl: document.querySelector(`.hint[data-hint="${lineNum}"]`), msg: msg };
  });

  // Rubric points
  let points = 0;
  RUBRIC.forEach(function (item) {
    if (item.boxes.every(function (k) { return box[k].ok; })) points += item.pts;
  });
  return { box: box, points: points };
}

// Outline each box green or orange; hints only when withHints is true (practice)
function showMarks(g, withHints) {
  Object.keys(g.box).forEach(function (k) {
    const b = g.box[k];
    b.el.classList.add(b.ok ? "ok" : "fix");
    if (b.hintEl) b.hintEl.textContent = (b.ok || !withHints) ? "" : b.msg;
  });
}

// Show the score bar in the top bar. withNext adds a "Next client" button.
function showScore(text, kind, withNext) {
  const score = document.getElementById("score");
  score.hidden = false;
  score.className = "score " + kind;
  score.textContent = text;
  const next = nextUnfinished();
  if (withNext && next !== null) {
    const btn = document.createElement("button");
    btn.className = "btn btn-primary";
    btn.textContent = examMode ? "Go to Return " + (next + 1) : "Next: client " + (next + 1) + ", " + firstName(next);
    btn.addEventListener("click", function () {
      current = next;
      showClient();
      window.scrollTo(0, 0);
    });
    score.appendChild(btn);
  } else if (withNext && examMode && !examMode.review && store.onAllSubmitted && doneCount() === clients.length) {
    // Reviewing the last return of the exam: the grade is one click away
    const btn = document.createElement("button");
    btn.className = "btn btn-primary";
    btn.textContent = "See my grade";
    btn.addEventListener("click", function () { store.onAllSubmitted(); });
    score.appendChild(btn);
  }
  const x = document.createElement("button");
  x.className = "score-close";
  x.setAttribute("aria-label", "Close message");
  x.innerHTML = "&times;";
  x.addEventListener("click", function () { score.hidden = true; });
  score.appendChild(x);
}

// Exam: "Return 1 submitted: 85 of 100."
function examMessage(p) {
  return "Return " + (current + 1) + ": " + (p.best * 5) + " of 100. " +
    "Orange boxes were wrong; the correct answer is in red beside each one.";
}

function finalMessage(p) {
  return "Final score: " + p.best + " of " + MAX_POINTS + " points (your best of " +
    (p.attempts || 0) + (p.attempts === 1 ? " submit)." : " submits).");
}


// ---------- "Check my work" / "Submit" ----------
// The real exam has one submit, so Submit takes two clicks
let submitArmed = false;
let submitTimer = null;
function disarmSubmit() {
  clearTimeout(submitTimer);
  submitArmed = false;
  document.getElementById("btn-check").classList.remove("armed");
  updateCheckButton();
}

function checkWork() {
  if (isLocked(current)) return;
  if (examMode && !submitArmed) {
    const btn = document.getElementById("btn-check");
    submitArmed = true;
    btn.classList.add("armed");
    btn.textContent = "Submit? You can't change it after. Click again";
    submitTimer = setTimeout(disarmSubmit, 5000);
    return;
  }
  if (examMode) { clearTimeout(submitTimer); submitArmed = false; document.getElementById("btn-check").classList.remove("armed"); }
  clearMarks();
  const exam = isExam(current);
  const g = grade();
  showMarks(g, !exam);   // exam format: outlines, but no hints

  // Save this attempt to the student's account
  const p = progressFor(current);
  if (saveFor === current) { clearTimeout(saveTimer); saveFor = null; }
  p.entries = readEntries();
  const attempt = { right: g.points, total: MAX_POINTS, at: Date.now() };
  p.attempts = (p.attempts || 0) + 1;
  p.history = (p.history || []).concat([attempt]);
  p.last = g.points;
  p.best = Math.max(p.best || 0, g.points);
  p.total = MAX_POINTS;
  const perfect = g.points === MAX_POINTS;
  const wasDone = !!p.done;
  if (perfect || (exam && p.attempts >= submitsAllowed())) p.done = true;
  store.recordCheck(current, p, attempt);
  if (p.done && !wasDone) drawTabs();
  updateCheckButton();

  const name = firstName(current);
  const allDone = doneCount() === clients.length;

  if (!exam) {
    if (!perfect) {
      showScore(g.points + " of " + MAX_POINTS + " points. Fix the boxes with an orange outline, then check again.", "score-work", false);
      return;
    }
    showScore("20 of 20 points. " + name + "'s return is done." + (allDone ? " That's all 10 clients." : ""), "score-good", true);
    celebrate();
    return;
  }

  // The real exam: one submit, then view-only with outlines and the score out of 100
  if (examMode) {
    setLocked(true);
    redAnswers(g);
    showScore(examMessage(p), perfect ? "score-good" : "score-final", true);
    showSubmitted(g);
    return;
  }

  // Exam format
  if (!p.done) {
    const left = MAX_SUBMITS - p.attempts;
    showScore("Submit " + p.attempts + " of " + MAX_SUBMITS + ": " + g.points + " of " + MAX_POINTS + " points. Best so far: " +
      p.best + ". " + left + (left === 1 ? " submit" : " submits") + " left. Fix the boxes with an orange outline and submit again.",
      "score-work", false);
    return;
  }
  setLocked(true);
  showScore(finalMessage(p) + (allDone ? " That's all 10 clients." : ""), perfect ? "score-good" : "score-final", true);
  if (perfect) celebrate();
}

// ---------- Big exam pop-ups: fade in (240ms), fade out (180ms), inert while leaving ----------
// The motion lives in style.css (.x-layer). exam.js uses these too.
const LAYER_EXIT_MS = 180;
function openLayer(el) {
  clearTimeout(el._closeTimer);
  el.hidden = false;
  el.inert = false;
  void el.offsetWidth;            // start from the closed state so the entrance plays
  el.classList.add("open");
}
function closeLayer(el) {
  if (el.hidden) return;
  el.classList.remove("open");
  el.inert = true;
  el._closeTimer = setTimeout(function () { el.hidden = true; el.inert = false; }, LAYER_EXIT_MS);
}
window.openLayer = openLayer;
window.closeLayer = closeLayer;

// ---------- The real exam: the big "Return N: X of 100" pop-up after each submit ----------
// Lists the rubric items that were wrong, with the points each cost (out of 100).
const RUBRIC_NOTES = {
  "Name": "Name: first name with middle initial, and last name",
  "Social security number": "Social security number",
  "Street and apt. no.": "Street address and apartment number",
  "City, state, ZIP": "City, state and ZIP code",
  "Filing status": "Filing status",
  "Digital assets": "Digital assets question",
  "Dependent box": "\"Someone can claim you as a dependent\" box",
  "Line 1a": "Line 1a: wages from W-2 Box 1",
  "Line 12": "Line 12: standard deduction",
  "Line 15": "Line 15: taxable income",
  "Line 25a": "Line 25a: federal income tax withheld (W-2 Box 2)",
  "Refund or amount you owe": "Line 34 or 37: refund or amount you owe"
};

function showSubmitted(g) {
  const i = current;
  const wrong = RUBRIC.filter(function (item) {
    return !item.boxes.every(function (k) { return g.box[k].ok; });
  });
  document.getElementById("x-sub-kicker").textContent = examMode.label + " · Return " + (i + 1) + " submitted";
  document.getElementById("x-sub-score").textContent = g.points * 5;
  const list = document.getElementById("x-sub-notes");
  if (wrong.length === 0) {
    list.innerHTML = '<p class="x-sub-perfect">Every box is right.</p>';
  } else {
    list.innerHTML = "<h3>What was wrong</h3><ul>" + wrong.map(function (item) {
      return "<li><span>" + RUBRIC_NOTES[item.name] + "</span><b>&minus;" + (item.pts * 5) + "</b></li>";
    }).join("") + "</ul>";
  }
  const next = nextUnfinished();
  const go = document.getElementById("x-sub-go");
  const rev = document.getElementById("x-sub-review");
  // Return 1: reviewing it is the filled button; Return 2 waits until they're ready.
  // Last return: "See my grade" is the filled one, and the review stays one click away.
  rev.textContent = "Review Return " + (i + 1);
  go.textContent = next !== null ? "Go to Return " + (next + 1) : "See my grade";
  rev.className = "btn x-big" + (next !== null ? " btn-exam" : "");
  go.className = "btn x-big" + (next !== null ? "" : " btn-exam");
  rev.onclick = function () {
    closeLayer(document.getElementById("x-submitted"));
    window.scrollTo(0, 0);
  };
  go.onclick = function () {
    closeLayer(document.getElementById("x-submitted"));
    if (next !== null) { current = next; showClient(); window.scrollTo(0, 0); }
    else if (store.onAllSubmitted) store.onAllSubmitted();
  };
  openLayer(document.getElementById("x-submitted"));
  (next !== null ? rev : go).focus();
}

// The next client after this one that isn't done yet (wraps around), or null if all are done
function nextUnfinished() {
  for (let k = 1; k < clients.length; k++) {
    const i = (current + k) % clients.length;
    if (!isDone(i)) return i;
  }
  return null;
}

// A helpful message for a wrong number, based on common mistakes (practice only)
function hintFor(lineNum, got, c) {
  if (lineNum === "1a") {
    if (got === c.box3 && c.box3 !== c.box1) return "That is Box 3. Line 1a comes from Box 1.";
    if (got === c.box2) return "That is Box 2. Line 1a comes from Box 1.";
    return "Copy the amount in W-2 Box 1.";
  }
  if (lineNum === "12") return "Single filers get the same standard deduction in 2026. Check the box on the left of the form.";
  if (lineNum === "15") {
    if (got < 0) return "Line 15 can never go below 0.";
    return "Line 1a minus Line 12. If that is less than 0, write 0.";
  }
  if (lineNum === "25a") {
    if (got === c.box4 || got === Math.round(c.box4) || got === Math.floor(c.box4)) return "That is Box 4 (Social Security). Line 25a comes from Box 2.";
    if (got === c.box1) return "That is Box 1. Line 25a comes from Box 2.";
    return "Copy the amount in W-2 Box 2.";
  }
  if (lineNum === "34" || lineNum === "37") {
    return "Bigger minus smaller. Compare Line 25a and Line 24.";
  }
  return "Check this line again.";
}


// ---------- "Show answers" (teacher only; answers appear in red) ----------
function showAnswers() {
  if (!store.isTeacher) return;
  clearMarks();
  redAnswers(null);
}

// Put the correct answers in red. With a grade (exam review), only beside the wrong boxes,
// labeled "Correct:", so the student sees their answer and the right one side by side.
function redAnswers(g) {
  const c = clients[current];
  const ans = answersFor(c);

  function redAfter(key, el, text) {
    if (g && g.box[key] && g.box[key].ok) return;
    const s = document.createElement("span");
    s.className = "answer";
    s.textContent = (g ? "Correct: " : "") + text;
    el.parentElement.appendChild(s);
  }

  redAfter("first", document.getElementById("h-first"), c.first);
  redAfter("last", document.getElementById("h-last"), c.last);
  redAfter("ssn", document.getElementById("h-ssn"), c.ssn);
  redAfter("address", document.getElementById("h-address"), c.address);
  redAfter("apt", document.getElementById("h-apt"), c.apt || "(blank)");
  redAfter("city", document.getElementById("h-city"), c.city);
  redAfter("state", document.getElementById("h-state"), c.state);
  redAfter("zip", document.getElementById("h-zip"), c.zip);
  redAfter("status", document.querySelector("#h-status label:last-of-type"), "Single");
  redAfter("digital", document.querySelector("#h-digital label:last-of-type"), "No");
  redAfter("dep", document.getElementById("dep-you"), c.dependent ? "Check this box" : "Leave unchecked");

  Object.keys(ans).forEach(function (lineNum) {
    const inp = document.querySelector(`input[data-line="${lineNum}"]`);
    redAfter(lineNum, inp, ans[lineNum] === null ? "(blank)" : dollars(ans[lineNum]));
  });
}


// ---------- Exam-format pop-up (opens before the first submit on clients 6 to 10) ----------
function showExamIntro() {
  const modal = document.getElementById("exam-intro");
  document.getElementById("exam-intro-title").textContent =
    "Client " + (current + 1) + " is in exam format";
  document.getElementById("exam-intro-go").textContent = "Start client " + (current + 1);
  modal.hidden = false;
  requestAnimationFrame(function () { modal.classList.add("open"); });
  document.getElementById("exam-intro-go").focus();
}

function closeExamIntro() {
  const modal = document.getElementById("exam-intro");
  modal.classList.remove("open");
  setTimeout(function () { modal.hidden = true; }, 180);
}


// ---------- Hook up the buttons and start ----------
document.getElementById("btn-check").addEventListener("click", checkWork);
document.getElementById("btn-answers").addEventListener("click", showAnswers);
document.getElementById("btn-clear").addEventListener("click", startOver);
document.getElementById("btn-exam-exit").addEventListener("click", function () { leaveExamMode(); });
document.getElementById("btn-tour").addEventListener("click", function () { startTour(); });
document.getElementById("exam-intro-go").addEventListener("click", closeExamIntro);
document.getElementById("exam-intro").addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeExamIntro();
});

// Keep the W-2 column just under the top bar, however tall the bar gets
const topbar = document.querySelector(".topbar");
new ResizeObserver(function () {
  document.documentElement.style.setProperty("--bar-h", topbar.offsetHeight + "px");
}).observe(topbar);

// Re-level the standard deduction box when the form changes size (fonts loading, window resizing)
new ResizeObserver(alignDeductionBox).observe(document.querySelector(".form1040"));

// ---------- Full screen is required for students ----------
// A cover with a "Go full screen" button shows whenever the page isn't full screen.
// The teacher isn't required to. Browsers without full screen support aren't blocked.
function fullScreenSupported() { return !!(document.documentElement.requestFullscreen && document.fullscreenEnabled); }
function updateFullScreenGate() {
  const need = store && !store.isTeacher && !examMode && fullScreenSupported() && !document.fullscreenElement;
  const gate = document.getElementById("fs-gate");
  gate.hidden = !need;
  if (need) document.getElementById("fs-go").focus();
}
document.getElementById("fs-go").addEventListener("click", function () {
  document.documentElement.requestFullscreen().catch(function () { /* the browser said no: the cover stays */ });
});
document.addEventListener("fullscreenchange", updateFullScreenGate);


// ---------- Start (main.js calls this after the student signs in) ----------
function startPractice(s) {
  store = s;
  document.getElementById("btn-answers").hidden = !store.isTeacher;
  document.getElementById("calc-fab").hidden = false;
  updateFullScreenGate();

  // Open on the client they were last working on, or else the first one not done
  if (typeof store.lastClient === "number" && clients[store.lastClient]) current = store.lastClient;
  else current = nextUnfinishedFrom(0);

  // Save as the student types or clicks a box
  const form = document.querySelector(".form1040");
  form.addEventListener("input", saveCurrent);
  form.addEventListener("change", saveCurrent);
  window.addEventListener("pagehide", flushSave);

  // SSN typed without dashes: add them when the student leaves the box
  document.getElementById("h-ssn").addEventListener("blur", function () {
    if (this.readOnly) return;
    const formatted = formatSsn(this.value);
    if (formatted !== this.value) { this.value = formatted; saveCurrent(); }
  });

  // First visit: the tour, on client 1
  if (!store.tourSeen) {
    current = 0;
    showClient();
    startTour();
    return;
  }
  showClient();
}

// ---------- The real exam (exam.js calls these) ----------
// pair: the student's 2 returns. examStore: the same shape as the practice store,
// saving to exams/{uid} instead. label: "Exam" or "Retest".
function enterExamMode(pair, examStore, label, review) {
  flushSave();
  if (!examMode) { practiceStore = store; practiceCurrent = current; }
  examMode = { label: label, review: !!review };
  clients = pair;
  store = examStore;
  current = isDone(0) && !isDone(1) ? 1 : 0;
  const sub = document.getElementById("x-submitted"); sub.hidden = true; sub.classList.remove("open");
  closeExamIntro();
  showClient();
  updateFullScreenGate();
  window.scrollTo(0, 0);
}

function leaveExamMode() {
  if (!examMode) return;
  flushSave();
  if (submitArmed) disarmSubmit();
  examMode = null;
  const sub = document.getElementById("x-submitted"); sub.hidden = true; sub.classList.remove("open");
  clients = CLIENTS;
  store = practiceStore;
  current = practiceCurrent;
  showClient();
  updateFullScreenGate();
}
window.enterExamMode = enterExamMode;
window.leaveExamMode = leaveExamMode;
window.examReturnShowing = function () { return examMode ? current : null; };

// The first client at or after "start" that isn't done (0 if all are done)
function nextUnfinishedFrom(start) {
  for (let k = 0; k < clients.length; k++) {
    const i = (start + k) % clients.length;
    if (!isDone(i)) return i;
  }
  return 0;
}
