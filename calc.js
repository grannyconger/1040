// calc.js
// A small calculator students can open from the bottom-right button and drag
// anywhere by its top bar. It works with the mouse, or with the keyboard while
// the calculator has focus (digits, + - * /, Enter, Backspace, Esc).
//
// Motion (kept short, because students use it many times a class):
//   - opens with a quick scale-and-fade from the button's corner (200ms), closes faster (150ms)
//   - dragging follows the pointer exactly, with no easing, and stays on screen
//   - keys darken instantly when pressed, with no animation to wait for

(function () {
  const panel = document.getElementById("calc");
  const fab = document.getElementById("calc-fab");
  const bar = document.getElementById("calc-bar");
  const valueEl = document.getElementById("calc-value");
  const exprEl = document.getElementById("calc-expr");
  const POS_KEY = "calc-position";
  const SYMBOL = { "+": "+", "-": "−", "*": "×", "/": "÷" };

  // ---------- The arithmetic ----------
  let cur = "0";       // the number being typed or shown
  let acc = null;      // the number before the operator
  let op = null;       // + - * /
  let fresh = true;    // the next digit starts a new number
  let error = false;

  function num(s) { return Number(s); }
  // Round away floating-point noise like 0.1 + 0.2 = 0.30000000000000004
  function tidy(n) { return Number(n.toPrecision(12)); }
  function compute(a, o, b) {
    if (o === "+") return tidy(a + b);
    if (o === "-") return tidy(a - b);
    if (o === "*") return tidy(a * b);
    if (o === "/") return b === 0 ? NaN : tidy(a / b);
    return b;
  }
  // "19600.5" -> "19,600.5" (keeps what was typed after the decimal point)
  function show(s) {
    if (s === "NaN" || s === "Infinity") return "Error";
    const neg = s.startsWith("-");
    const parts = (neg ? s.slice(1) : s).split(".");
    const whole = Number(parts[0] || "0").toLocaleString("en-US");
    return (neg ? "-" : "") + whole + (parts.length > 1 ? "." + parts[1] : "");
  }
  function render() {
    valueEl.textContent = error ? "Can't divide by 0" : show(cur);
    valueEl.classList.toggle("small", valueEl.textContent.length > 12);
  }

  function press(k) {
    if (error && k !== "C") { error = false; cur = "0"; acc = null; op = null; fresh = true; exprEl.textContent = ""; }

    if (/^[0-9]$/.test(k)) {
      if (fresh) { cur = k; fresh = false; }
      else if (cur.replace(/[-.]/g, "").length < 15) cur = cur === "0" ? k : cur + k;
    } else if (k === ".") {
      if (fresh) { cur = "0."; fresh = false; }
      else if (!cur.includes(".")) cur += ".";
    } else if (k in SYMBOL) {
      if (acc !== null && op && !fresh) {
        const r = compute(acc, op, num(cur));
        if (isNaN(r)) { error = true; render(); return; }
        acc = r; cur = String(r);
      } else {
        acc = num(cur);
      }
      op = k; fresh = true;
      exprEl.textContent = show(String(acc)) + " " + SYMBOL[op];
    } else if (k === "=" || k === "Enter") {
      if (op === null || acc === null) return;
      const b = num(cur);
      const r = compute(acc, op, b);
      exprEl.textContent = show(String(acc)) + " " + SYMBOL[op] + " " + show(String(b)) + " =";
      if (isNaN(r)) { error = true; render(); return; }
      cur = String(r); acc = null; op = null; fresh = true;
    } else if (k === "C") {
      cur = "0"; acc = null; op = null; fresh = true; error = false; exprEl.textContent = "";
    } else if (k === "Backspace") {
      if (!fresh) { cur = cur.slice(0, -1); if (cur === "" || cur === "-") { cur = "0"; fresh = true; } }
    } else if (k === "%") {
      cur = String(tidy(num(cur) / 100)); fresh = true;
    }
    render();
  }

  panel.querySelector(".calc-keys").addEventListener("click", function (e) {
    const b = e.target.closest("button[data-k]");
    if (b) press(b.dataset.k);
  });

  // Keyboard, only while the calculator has focus (so typing in the 1040 is never affected)
  panel.addEventListener("keydown", function (e) {
    let k = e.key;
    if (k === "Escape") { e.preventDefault(); close(); return; }
    if (k === "x" || k === "X") k = "*";
    if (k === "c" || k === "C" || k === "Delete") k = "C";
    if (/^[0-9]$/.test(k) || k === "." || k in SYMBOL || k === "=" || k === "Enter" || k === "Backspace" || k === "C" || k === "%") {
      e.preventDefault();
      press(k);
      const btn = panel.querySelector('[data-k="' + (k === "Enter" ? "=" : k) + '"]');
      if (btn) { btn.classList.add("pressed"); setTimeout(function () { btn.classList.remove("pressed"); }, 90); }
    }
  });

  // ---------- Where it sits, and dragging ----------
  let pos = null;
  try { pos = JSON.parse(localStorage.getItem(POS_KEY)); } catch (e) { pos = null; }

  function clamp(p) {
    const w = panel.offsetWidth, h = panel.offsetHeight;
    return {
      x: Math.min(Math.max(8, p.x), window.innerWidth - w - 8),
      y: Math.min(Math.max(8, p.y), window.innerHeight - h - 8)
    };
  }
  function place(p) {
    pos = clamp(p);
    panel.style.translate = pos.x + "px " + pos.y + "px";
  }
  function defaultPos() {
    // just above the button, in the bottom-right corner
    return { x: window.innerWidth - panel.offsetWidth - 16, y: window.innerHeight - panel.offsetHeight - 76 };
  }

  let drag = null;
  bar.addEventListener("pointerdown", function (e) {
    if (e.target.closest("button")) return;           // the close button isn't a drag handle
    drag = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    bar.setPointerCapture(e.pointerId);
    panel.classList.add("dragging");
    e.preventDefault();
  });
  bar.addEventListener("pointermove", function (e) {
    if (!drag) return;
    place({ x: e.clientX - drag.dx, y: e.clientY - drag.dy });
  });
  function endDrag() {
    if (!drag) return;
    drag = null;
    panel.classList.remove("dragging");
    try { localStorage.setItem(POS_KEY, JSON.stringify(pos)); } catch (e) { /* not saved: fine */ }
  }
  bar.addEventListener("pointerup", endDrag);
  bar.addEventListener("pointercancel", endDrag);

  // Keep it on screen if the window changes size (like entering full screen)
  window.addEventListener("resize", function () { if (!panel.hidden && pos) place(pos); });

  // ---------- Open and close ----------
  let closeTimer = null;
  function open() {
    clearTimeout(closeTimer);
    panel.hidden = false;
    panel.inert = false;
    panel.classList.remove("closing");
    place(pos || defaultPos());
    requestAnimationFrame(function () { panel.classList.add("open"); });
    fab.setAttribute("aria-expanded", "true");
    panel.focus();
  }
  function close() {
    panel.classList.remove("open");
    panel.classList.add("closing");
    panel.inert = true;
    fab.setAttribute("aria-expanded", "false");
    closeTimer = setTimeout(function () { panel.hidden = true; panel.classList.remove("closing"); }, 150);
    fab.focus();
  }
  fab.addEventListener("click", function () { panel.classList.contains("open") ? close() : open(); });
  document.getElementById("calc-close").addEventListener("click", close);

  panel.tabIndex = -1;
  render();
})();
