// tour.js
// A short walkthrough of the page, shown the first time a student signs in
// (and any time they click "Tour"). It lights up one section at a time with a
// card that says what the section is for. Students have seen all of this in
// class, so each card is a reminder of how to use the page, not a lesson.

const TOUR_STEPS = [
  {
    target: ["#client-tabs"],
    title: "Your 10 clients",
    text: "Each button is one person whose return you'll file. Clients 1 to 5 are practice: check as often as you want, with hints. Clients 6 to 10 work like the exam: 2 submits, best score counts. A button turns solid green when you finish it."
  },
  {
    target: [".story-card"],
    title: "The story card",
    text: "Read this first. It tells you two things the W-2 can't: the filing status, and whether someone claims this person as a dependent."
  },
  {
    target: [".steps-card"],
    title: "The four steps",
    text: "Your guide to the money lines: copy, subtract, compare, answer. Each colored tag here matches a tag beside a line on the 1040."
  },
  {
    target: ["#w2"],
    title: "The W-2",
    text: "Every name and number you copy comes from here. It stays beside the form while you scroll, so you never lose your place."
  },
  {
    target: [".name-grid"],
    title: "Name and address",
    text: "Copy these from W-2 boxes e and f, middle initial included. If the address has an apartment number, it goes in Apt. no. The gray spouse boxes stay empty."
  },
  {
    target: ["#h-status", "#h-digital", "#h-dependent"],
    title: "Three checkbox questions",
    text: "Filing status, digital assets, and the dependent box. The story card has all three answers."
  },
  {
    target: ["#page1-lines"],
    title: "The money lines",
    text: "Fill in only the white boxes. Commas and cents are optional. Gray lines aren't used in this class. Page 2 has the rest, and line 24 is filled in for you."
  },
  {
    target: ["#btn-check"],
    title: "Check my work",
    text: "Scores your return out of 20 points, the same way as the exam. Green outlines are right, orange ones need fixing. The money lines are worth the most."
  },
  {
    target: ["#calc-fab"],
    title: "Calculator",
    text: "Opens a calculator for the subtract and compare steps. Drag it by its top bar to anywhere on the screen, so it never covers what you need."
  },
  {
    target: [".who"],
    title: "Your work saves itself",
    text: "Everything saves to your school account as you type, so you can stop and pick up on any computer. On a shared computer, sign out when you're done."
  }
];

let tourIndex = -1;
let tourFrame = null;

function tourRunning() { return tourIndex >= 0; }

function startTour() {
  // The tour always shows client 1
  if (typeof current !== "undefined" && current !== 0) {
    current = 0;
    showClient();
  }
  closeExamIntro();
  window.scrollTo(0, 0);
  tourIndex = 0;
  document.getElementById("tour").hidden = false;
  requestAnimationFrame(function () { document.getElementById("tour").classList.add("open"); });
  showTourStep();
  followTarget();
}

function endTour() {
  tourIndex = -1;
  cancelAnimationFrame(tourFrame);
  const el = document.getElementById("tour");
  el.classList.remove("open");
  setTimeout(function () { el.hidden = true; }, 180);
  window.scrollTo(0, 0);
  if (store && !store.tourSeen) {
    store.tourSeen = true;
    store.markTourSeen();
  }
  document.getElementById("btn-tour").focus();
}

function showTourStep() {
  const step = TOUR_STEPS[tourIndex];
  const last = tourIndex === TOUR_STEPS.length - 1;
  document.getElementById("tour-count").textContent = (tourIndex + 1) + " of " + TOUR_STEPS.length;
  document.getElementById("tour-title").textContent = step.title;
  document.getElementById("tour-text").textContent = step.text;
  document.getElementById("tour-back").hidden = tourIndex === 0;
  document.getElementById("tour-next").textContent = last ? "Start with " + CLIENTS[0].first.split(" ")[0] : "Next";
  document.getElementById("tour-skip").hidden = last;

  // Bring the section into view (the top bar and W-2 column are sticky, so they're always visible)
  const first = document.querySelector(step.target[0]);
  const r = first.getBoundingClientRect();
  if (r.top < 0 || r.bottom > window.innerHeight) {
    first.scrollIntoView({ block: "center" });
  }
  document.getElementById("tour-next").focus();
}

// The rectangle around all of a step's elements, in screen coordinates
function tourRect(step) {
  let top = Infinity, left = Infinity, right = -Infinity, bottom = -Infinity;
  step.target.forEach(function (sel) {
    const r = document.querySelector(sel).getBoundingClientRect();
    top = Math.min(top, r.top); left = Math.min(left, r.left);
    right = Math.max(right, r.right); bottom = Math.max(bottom, r.bottom);
  });
  const pad = 8;
  return { top: top - pad, left: left - pad, width: right - left + pad * 2, height: bottom - top + pad * 2 };
}

// Every frame: keep the spotlight on the section and the card beside it
function followTarget() {
  if (!tourRunning()) return;
  const r = tourRect(TOUR_STEPS[tourIndex]);
  const spot = document.getElementById("tour-spot");
  spot.style.transform = "translate(" + r.left + "px," + r.top + "px)";
  spot.style.width = r.width + "px";
  spot.style.height = r.height + "px";

  // Card: beside the section if it fits (below it for wide, short sections), else below, else above
  const card = document.getElementById("tour-card");
  const cw = card.offsetWidth, ch = card.offsetHeight, gap = 16, vw = window.innerWidth, vh = window.innerHeight;
  const fitsBelow = r.top + r.height + gap + ch <= vh - 12;
  const wideAndShort = r.width > vw * 0.4 && r.height < vh * 0.3;
  let x, y;
  if (wideAndShort && fitsBelow) { x = r.left; y = r.top + r.height + gap; }
  else if (r.left + r.width + gap + cw <= vw - 12) { x = r.left + r.width + gap; y = r.top; }
  else if (r.left - gap - cw >= 12) { x = r.left - gap - cw; y = r.top; }
  else if (fitsBelow) { x = r.left; y = r.top + r.height + gap; }
  else { x = r.left; y = r.top - gap - ch; }
  x = Math.min(Math.max(12, x), vw - cw - 12);
  y = Math.min(Math.max(12, y), vh - ch - 12);
  card.style.transform = "translate(" + Math.round(x) + "px," + Math.round(y) + "px)";

  tourFrame = requestAnimationFrame(followTarget);
}

function tourNext() {
  if (tourIndex === TOUR_STEPS.length - 1) { endTour(); return; }
  tourIndex++;
  showTourStep();
}
function tourBack() {
  if (tourIndex === 0) return;
  tourIndex--;
  showTourStep();
}

document.getElementById("tour-next").addEventListener("click", tourNext);
document.getElementById("tour-back").addEventListener("click", tourBack);
document.getElementById("tour-skip").addEventListener("click", endTour);
document.getElementById("tour").addEventListener("keydown", function (e) {
  if (e.key === "Escape") endTour();
  else if (e.key === "ArrowRight") tourNext();
  else if (e.key === "ArrowLeft") tourBack();
});
