// app.js
// This file makes the page work:
//   1. Draws the client buttons, the W-2 and the 1040 lines
//   2. Checks the student's answers when they click "Check my work"
//      and saves each attempt to the student's account (through main.js)
//   3. Shows the answers in red when they click "Show answers"

// ---------- Settings ----------
const STANDARD_DEDUCTION = 16100;   // 2026, Single

// Which client is showing right now (0 = the first one)
let current = 0;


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

// Read a number a student typed, like "$19,600".
// Returns: a number, or null if empty, or "cents" if they typed a decimal point,
// or "bad" if it isn't a number at all.
function readNumber(text) {
  let t = text.replace(/[$,\s]/g, "");     // remove $ signs, commas, spaces
  if (t === "") return null;
  if (t.includes(".")) return "cents";
  if (!/^-?\d+$/.test(t)) return "bad";
  return Number(t);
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


// ---------- Saving work to the student's account ----------
// main.js signs the student in, loads their saved progress from Firestore,
// then calls startPractice(store). The store saves back to Firestore:
//   store.progress                 { "0": { entries, done, attempts, best, last, total, history }, ... }
//   store.lastClient               the client they were last working on
//   store.saveEntries(i, entries)  saves what's typed for client i
//   store.recordCheck(i, p, try)   saves one "Check my work" attempt for client i
//   store.clearEntries(i)          erases what's typed for client i
let store = null;

function progressFor(i) {
  if (!store.progress[i]) store.progress[i] = {};
  return store.progress[i];
}
function isDone(i) { return !!(store.progress[i] && store.progress[i].done); }
function doneCount() {
  let n = 0;
  CLIENTS.forEach(function (c, i) { if (isDone(i)) n++; });
  return n;
}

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
// A finished client gets a green check, and a count shows how many are done.
function drawTabs() {
  const nav = document.getElementById("client-tabs");
  nav.innerHTML = "";
  CLIENTS.forEach(function (c, i) {
    const b = document.createElement("button");
    b.className = "tab" + (i === current ? " active" : "");
    if (i === current) b.setAttribute("aria-current", "true");
    b.innerHTML = (isDone(i) ? '<span class="done-mark" aria-label="done">&#10003;</span>' : "") +
      (i + 1) + ". " + c.first.split(" ")[0];
    b.addEventListener("click", function () {
      if (i === current) return;
      current = i;
      showClient();
    });
    nav.appendChild(b);
  });
  if (doneCount() > 0) {
    const p = document.createElement("span");
    p.className = "progress";
    p.textContent = doneCount() + " of " + CLIENTS.length + " done";
    nav.appendChild(p);
  }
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


// ---------- Show a client (called when a client button is clicked) ----------
function showClient() {
  flushSave();
  const c = CLIENTS[current];

  drawTabs();
  document.getElementById("client-name").textContent =
    "Client " + (current + 1) + ": " + c.first + ". " + c.last + ", age " + c.age;
  document.getElementById("client-story").textContent = c.story;
  drawW2(c);
  drawLines(PAGE1_LINES, "page1-lines", c);
  drawLines(PAGE2_LINES, "page2-lines", c);
  disarmStartOver();
  clearMarks();
  fillEntries(progressFor(current).entries || {});   // bring back this client's saved work
}


// ---------- "Start over": erase this client's work ----------
// It takes two clicks, so one slip of the mouse can't erase everything.
let armTimer = null;

function startOver() {
  const btn = document.getElementById("btn-clear");
  if (!btn.classList.contains("armed")) {
    btn.classList.add("armed");
    btn.textContent = "Erase " + CLIENTS[current].first.split(" ")[0] + "'s work? Click again";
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


// ---------- Mark one item right or wrong ----------
// "el" is the thing to outline, "hintEl" is where the message goes.
function mark(el, isRight, hintEl, message) {
  el.classList.add(isRight ? "ok" : "fix");
  if (hintEl) hintEl.textContent = isRight ? "" : message;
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


// ---------- "Check my work" ----------
function checkWork() {
  clearMarks();
  const c = CLIENTS[current];
  const ans = answersFor(c);
  let right = 0;
  let total = 0;

  // --- Header text boxes ---
  const headerChecks = [
    { id: "h-first",   want: c.first,   tip: "Copy the first name and middle initial from W-2 Box e." },
    { id: "h-last",    want: c.last,    tip: "Copy the last name from W-2 Box e." },
    { id: "h-ssn",     want: c.ssn,     tip: "Copy the number from W-2 Box a." },
    { id: "h-address", want: c.address, tip: "Copy the street address from W-2 Box f." },
    { id: "h-apt",     want: c.apt,     tip: c.apt ? "Look for the Apt number in W-2 Box f." : "This client has no apartment number. Leave it blank." },
    { id: "h-city",    want: c.city,    tip: "Copy the city from W-2 Box f." },
    { id: "h-state",   want: c.state,   tip: "Use the 2-letter state code from W-2 Box f." },
    { id: "h-zip",     want: c.zip,     tip: "Copy the ZIP code from W-2 Box f." }
  ];

  headerChecks.forEach(function (h) {
    const inp = document.getElementById(h.id);
    let typed = tidy(inp.value);
    if (h.id === "h-apt") typed = typed.replace(/^apt ?/, "");   // "Apt 3" and "3" both count
    const isRight = typed === tidy(h.want);
    mark(inp, isRight, hintAfter(inp), h.tip);
    total++;
    if (isRight) right++;
  });

  // --- Filing status: should be Single ---
  const status = document.querySelector("input[name=status]:checked");
  const statusRight = status !== null && status.value === "single";
  mark(document.getElementById("h-status"), statusRight, hintAfter(document.querySelector("#h-status label:last-of-type")),
    "Every client in this practice files Single.");
  total++; if (statusRight) right++;

  // --- Digital assets: should be No ---
  const digital = document.querySelector("input[name=digital]:checked");
  const digitalRight = digital !== null && digital.value === "no";
  mark(document.getElementById("h-digital"), digitalRight, hintAfter(document.querySelector("#h-digital label:last-of-type")),
    "Read the story card. No one here has digital assets.");
  total++; if (digitalRight) right++;

  // --- Dependent checkbox: comes from the story ---
  const depBox = document.getElementById("dep-you").checked;
  const depRight = depBox === c.dependent;
  mark(document.getElementById("h-dependent"), depRight, hintAfter(document.getElementById("dep-you")),
    "Read the story again. Do the parents claim this person?");
  total++; if (depRight) right++;

  // --- The money lines ---
  Object.keys(ans).forEach(function (lineNum) {
    const inp = document.querySelector(`input[data-line="${lineNum}"]`);
    const hint = document.querySelector(`.hint[data-hint="${lineNum}"]`);
    const want = ans[lineNum];
    const got = readNumber(inp.value);
    let isRight;
    let msg = "";

    if (got === "cents") {
      isRight = false;
      msg = "Whole dollars only. Leave off the cents.";
    } else if (got === "bad") {
      isRight = false;
      msg = "Type a number, like 19,600.";
    } else if (want === null) {
      // This line should be blank (or 0)
      isRight = (got === null || got === 0);
      msg = "Leave this blank. Compare Line 25a and Line 24. Which is bigger?";
    } else {
      isRight = (got === want);
      msg = hintFor(lineNum, got, c);
    }

    mark(inp, isRight, hint, msg);
    total++;
    if (isRight) right++;
  });

  // --- Score message (shown in the top bar, so it's always in view) ---
  const score = document.getElementById("score");
  score.hidden = false;
  score.className = "score " + (right === total ? "score-good" : "score-work");

  // Save this attempt to the student's account
  const p = progressFor(current);
  if (saveFor === current) { clearTimeout(saveTimer); saveFor = null; }
  p.entries = readEntries();
  const attempt = { right: right, total: total, at: Date.now() };
  p.attempts = (p.attempts || 0) + 1;
  p.history = (p.history || []).concat([attempt]);
  p.last = right;
  p.best = Math.max(p.best || 0, right);
  p.total = total;
  const firstFinish = right === total && !p.done;
  if (right === total) p.done = true;
  store.recordCheck(current, p, attempt);
  if (firstFinish) drawTabs();

  if (right < total) {
    score.textContent = right + " of " + total + " correct. Fix the boxes with an orange outline.";
    return;
  }

  // All correct: offer the next client
  const next = nextUnfinished();
  const name = CLIENTS[current].first.split(" ")[0];
  if (next === null) {
    score.textContent = "All " + total + " correct. That's all " + CLIENTS.length + " clients done. Great work!";
    return;
  }
  score.textContent = "All " + total + " correct. " + name + "'s return is done.";
  const btn = document.createElement("button");
  btn.className = "btn btn-primary";
  btn.textContent = "Next: client " + (next + 1) + ", " + CLIENTS[next].first.split(" ")[0] + " →";
  btn.addEventListener("click", function () {
    current = next;
    showClient();
    window.scrollTo(0, 0);
  });
  score.appendChild(btn);
}

// The next client after this one that isn't done yet (wraps around), or null if all are done
function nextUnfinished() {
  for (let k = 1; k < CLIENTS.length; k++) {
    const i = (current + k) % CLIENTS.length;
    if (!isDone(i)) return i;
  }
  return null;
}

// A helpful message for a wrong number, based on common mistakes
function hintFor(lineNum, got, c) {
  if (lineNum === "1a") {
    if (got === c.box3 && c.box3 !== c.box1) return "That is Box 3. Line 1a comes from Box 1.";
    if (got === c.box2) return "That is Box 2. Line 1a comes from Box 1.";
    return "Copy W-2 Box 1 in whole dollars.";
  }
  if (lineNum === "12") return "Single filers get the same standard deduction in 2026. Check the box on the left of the form.";
  if (lineNum === "15") {
    if (got < 0) return "Line 15 can never go below 0.";
    return "Line 1a minus Line 12. If that is less than 0, write 0.";
  }
  if (lineNum === "25a") {
    if (Math.round(got) === Math.round(c.box4) || got === Math.floor(c.box4)) return "That is Box 4 (Social Security). Line 25a comes from Box 2.";
    if (got === c.box1) return "That is Box 1. Line 25a comes from Box 2.";
    return "Copy W-2 Box 2 in whole dollars.";
  }
  if (lineNum === "34" || lineNum === "37") {
    return "Bigger minus smaller. Compare Line 25a and Line 24.";
  }
  return "Check this line again.";
}


// ---------- "Show answers" (answers appear in red) ----------
function showAnswers() {
  clearMarks();
  const c = CLIENTS[current];
  const ans = answersFor(c);

  // Put a red answer next to an element
  function redAfter(el, text) {
    const s = document.createElement("span");
    s.className = "answer";
    s.textContent = text;
    el.parentElement.appendChild(s);
  }

  redAfter(document.getElementById("h-first"), c.first);
  redAfter(document.getElementById("h-last"), c.last);
  redAfter(document.getElementById("h-ssn"), c.ssn);
  redAfter(document.getElementById("h-address"), c.address);
  redAfter(document.getElementById("h-apt"), c.apt || "(blank)");
  redAfter(document.getElementById("h-city"), c.city);
  redAfter(document.getElementById("h-state"), c.state);
  redAfter(document.getElementById("h-zip"), c.zip);
  redAfter(document.querySelector("#h-status label:last-of-type"), "Single");
  redAfter(document.querySelector("#h-digital label:last-of-type"), "No");
  redAfter(document.getElementById("dep-you"), c.dependent ? "Check this box" : "Leave unchecked");

  Object.keys(ans).forEach(function (lineNum) {
    const inp = document.querySelector(`input[data-line="${lineNum}"]`);
    redAfter(inp, ans[lineNum] === null ? "(blank)" : dollars(ans[lineNum]));
  });
}


// ---------- Hook up the buttons and start ----------
document.getElementById("btn-check").addEventListener("click", checkWork);
document.getElementById("btn-answers").addEventListener("click", showAnswers);
document.getElementById("btn-clear").addEventListener("click", startOver);

// Keep the W-2 column just under the top bar, however tall the bar gets
const topbar = document.querySelector(".topbar");
new ResizeObserver(function () {
  document.documentElement.style.setProperty("--bar-h", topbar.offsetHeight + "px");
}).observe(topbar);

// ---------- Start (main.js calls this after the student signs in) ----------
function startPractice(s) {
  store = s;

  // Open on the client they were last working on, or else the first one not done
  if (typeof store.lastClient === "number" && CLIENTS[store.lastClient]) current = store.lastClient;
  else current = nextUnfinishedFrom(0);

  // Save as the student types or clicks a box
  const form = document.querySelector(".form1040");
  form.addEventListener("input", saveCurrent);
  form.addEventListener("change", saveCurrent);
  window.addEventListener("pagehide", flushSave);

  showClient();
}

// The first client at or after "start" that isn't done (0 if all are done)
function nextUnfinishedFrom(start) {
  for (let k = 0; k < CLIENTS.length; k++) {
    const i = (start + k) % CLIENTS.length;
    if (!isDone(i)) return i;
  }
  return 0;
}
