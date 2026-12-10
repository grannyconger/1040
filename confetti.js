// confetti.js
// A whole-screen confetti celebration for a perfect 20 of 20.
// Two party poppers fire from the bottom corners: paper bits, tiny tax forms,
// dollar signs, stars and curly ribbons arc up, flip and flutter, then fall.
// It's a rare moment, so it gets a little show, but it's done in 2.5 seconds
// and never blocks the page (clicks pass straight through it).
// With "reduce motion" turned on, nothing moves: the pieces fade in and out in place.

const CONFETTI = {
  duration: 2500,       // ms, the whole celebration
  fadeFrom: 1900,       // ms, when everything starts to fade out
  windUp: 110,          // ms, a beat before the poppers fire
  perSide: 75,          // pieces from each corner
  shower: 70,           // pieces that fall from the top edge, so it fills the whole screen
  gravity: 1500,        // px per second per second
  colors: ["#2340B8", "#1F6B45", "#FFE45C", "#5B2A86", "#8FA0F0", "#F28CB1", "#3FB27F"]
};

let confettiRun = null;

function celebrate() {
  if (confettiRun) cancelAnimationFrame(confettiRun.frame);

  const canvas = document.getElementById("confetti");
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const vw = window.innerWidth, vh = window.innerHeight;
  canvas.width = vw * dpr; canvas.height = vh * dpr;
  canvas.style.width = vw + "px"; canvas.style.height = vh + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  canvas.hidden = false;

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pieces = [];
  const kinds = ["paper", "paper", "paper", "paper", "dot", "dollar", "form", "star", "ribbon", "ribbon"];

  for (let side = 0; side < 2; side++) {
    for (let k = 0; k < CONFETTI.perSide; k++) {
      const dir = side === 0 ? 1 : -1;                         // left popper fires right, right fires left
      const angle = (58 + Math.random() * 26) * Math.PI / 180;  // degrees above the horizon
      const speed = vh * (1.25 + Math.random() * 0.75);         // tall screens get a taller burst
      pieces.push({
        kind: kinds[Math.floor(Math.random() * kinds.length)],
        color: CONFETTI.colors[Math.floor(Math.random() * CONFETTI.colors.length)],
        size: 7 + Math.random() * 7,
        x: side === 0 ? -10 : vw + 10,
        y: vh + 10,
        vx: Math.cos(angle) * speed * dir,
        vy: -Math.sin(angle) * speed,
        delay: CONFETTI.windUp + Math.random() * 140,           // a ragged burst reads as a real popper
        spin: (Math.random() - 0.5) * 12,                       // radians per second
        rot: Math.random() * Math.PI * 2,
        flip: 4 + Math.random() * 8,                            // paper turning over in the air
        phase: Math.random() * Math.PI * 2,
        sway: 20 + Math.random() * 40,                          // side-to-side drift as it falls
        // reduced motion: a resting spot somewhere on screen
        sx: Math.random() * vw, sy: Math.random() * vh * 0.85
      });
    }
  }

  // A light shower from the top edge, starting as the popper burst peaks
  for (let k = 0; k < CONFETTI.shower; k++) {
    pieces.push({
      kind: kinds[Math.floor(Math.random() * kinds.length)],
      color: CONFETTI.colors[Math.floor(Math.random() * CONFETTI.colors.length)],
      size: 7 + Math.random() * 7,
      x: Math.random() * vw, y: -20 - Math.random() * 60,
      vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 120,
      delay: CONFETTI.windUp + 200 + Math.random() * 500,
      spin: (Math.random() - 0.5) * 10, rot: Math.random() * Math.PI * 2,
      flip: 4 + Math.random() * 8, phase: Math.random() * Math.PI * 2, sway: 20 + Math.random() * 40,
      sx: Math.random() * vw, sy: Math.random() * vh * 0.85
    });
  }

  const start = performance.now();
  let lastT = start;

  function frame(now) {
    const t = now - start;
    const dt = Math.min(0.033, (now - lastT) / 1000);
    lastT = now;
    ctx.clearRect(0, 0, vw, vh);

    // Everything fades together at the end
    let alpha = 1;
    if (still) alpha = t < 300 ? t / 300 : 1;
    if (t > CONFETTI.fadeFrom) alpha = Math.max(0, 1 - (t - CONFETTI.fadeFrom) / (CONFETTI.duration - CONFETTI.fadeFrom));
    ctx.globalAlpha = alpha;

    pieces.forEach(function (p) {
      if (still) { draw(ctx, p, p.sx, p.sy, p.rot, 1); return; }
      if (t < p.delay) return;
      // Air drag slows the burst, gravity bends it into an arc
      const drag = Math.pow(0.28, dt);
      p.vx *= drag;
      p.vy = p.vy * drag + CONFETTI.gravity * dt;
      if (p.vy > 320) p.vy = 320;                              // paper falls slowly
      p.x += p.vx * dt + Math.sin(t / 1000 * 3 + p.phase) * p.sway * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      draw(ctx, p, p.x, p.y, p.rot, Math.cos(t / 1000 * p.flip + p.phase));
    });

    if (t < CONFETTI.duration) {
      confettiRun.frame = requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, vw, vh);
      canvas.hidden = true;
      confettiRun = null;
    }
  }

  confettiRun = { frame: requestAnimationFrame(frame) };
}

// Draw one piece. "turn" (-1 to 1) squashes it to look like it's flipping over.
function draw(ctx, p, x, y, rot, turn) {
  const s = p.size;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, Math.max(0.08, Math.abs(turn)));
  ctx.fillStyle = p.color;
  ctx.strokeStyle = p.color;

  if (p.kind === "paper") {
    ctx.fillRect(-s / 2, -s * 0.3, s, s * 0.6);
  } else if (p.kind === "dot") {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.35, 0, Math.PI * 2); ctx.fill();
  } else if (p.kind === "dollar") {
    ctx.font = "800 " + Math.round(s * 1.7) + "px 'Nunito Sans', Arial, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#1F6B45";
    ctx.fillText("$", 0, 0);
  } else if (p.kind === "form") {
    // A tiny tax form: white page, blue header bar, three lines
    const w = s * 1.1, h = s * 1.45;
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.lineWidth = 1; ctx.strokeStyle = "#14213D"; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = "#2340B8"; ctx.fillRect(-w / 2, -h / 2, w, h * 0.22);
    ctx.fillStyle = "#8FA0F0";
    for (let i = 0; i < 3; i++) ctx.fillRect(-w / 2 + 2, -h / 2 + h * (0.38 + i * 0.18), w - 4, 1.2);
  } else if (p.kind === "star") {
    ctx.fillStyle = "#FFE45C";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s * 0.62 : s * 0.26;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = "#B8860B"; ctx.stroke();
  } else {
    // A curly ribbon
    ctx.lineWidth = 2.4; ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      const px = (u - 0.5) * s * 2.2;
      const py = Math.sin(u * Math.PI * 3) * s * 0.35;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}
