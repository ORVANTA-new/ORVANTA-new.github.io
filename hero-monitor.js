/* ORVANTA — 3D STUDIO MONITOR HERO (CSS-3D + Canvas 2D, no libraries) */
(() => {
"use strict";
const W = 960, H = 600, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = t => 1 - Math.pow(1 - t, 3);
const rnd = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
const box = (c, x, y, w, h, f, r = 0) => { c.fillStyle = f; rr(c, x, y, w, h, r); c.fill(); };
const txt = (c, s, x, y, sz, col, wt = 600, al = "left") => { c.font = `${wt} ${sz}px "Space Grotesk",system-ui,sans-serif`; c.fillStyle = col; c.textAlign = al; c.textBaseline = "middle"; c.fillText(s, x, y); };
const lg = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };

/* 1) GRAPHIC DESIGN */
const DESIGNS = [
  { n: "Summer Poster", a: "#ff7a59", b: "#7b2ff7", s: "circle", t: "SUMMER" },
  { n: "Social Post", a: "#00c2a8", b: "#0b3d91", s: "bars", t: "NEW DROP" },
  { n: "Brand Card", a: "#f7f3ea", b: "#d9b879", s: "logo", t: "ORVANTA", dark: 1 },
  { n: "Packaging", a: "#232946", b: "#eebbc3", s: "box", t: "AURA" },
  { n: "Music Poster", a: "#141e30", b: "#ff4e50", s: "rings", t: "NIGHT" }
];
function drawDesign(c, t) {
  box(c, 0, 0, W, H, "#1b1c22"); box(c, 0, 0, W, 30, "#25262e");
  ["File", "Edit", "Image", "Layer", "Type", "Filter"].forEach((s, i) => txt(c, s, 16 + i * 52, 15, 12, "#aab", 500));
  box(c, 0, 30, 46, H - 30, "#222329");
  for (let i = 0; i < 8; i++) box(c, 11, 46 + i * 42, 24, 24, i === Math.floor(t * .8) % 8 ? "#31a8ff" : "#3a3b45", 5);
  box(c, 46, 30, 674, H - 30, "#14151a");
  const n = Math.floor(t / 3.6) % 5, lt = t % 3.6, p = clamp(lt / 2.6), d = DESIGNS[n];
  const ax = 253, ay = 120, aw = 260, ah = 350, e = ease(seg(p, .2, .55));
  c.save(); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 30; box(c, ax, ay, aw, ah, "#000"); c.restore();
  c.save(); rr(c, ax, ay, aw, ah, 2); c.clip();
  c.fillStyle = lg(c, ax, ay, ax + aw, ay + ah, d.a, d.b); c.fillRect(ax, ay, aw, ah * ease(seg(p, 0, .25)));
  const cx = ax + aw / 2, cy = ay + ah * .4;
  c.fillStyle = d.dark ? "#222" : "rgba(255,255,255,.85)"; c.strokeStyle = c.fillStyle; c.lineWidth = 5;
  if (d.s === "circle") { c.fillStyle = "#ffd166"; c.beginPath(); c.arc(cx, cy, 70 * e, 0, TAU); c.fill(); }
  if (d.s === "bars") for (let i = 0; i < 6; i++) c.fillRect(ax + 30 + i * 36, ay + ah * .62 - e * (40 + rnd(i + n) * 110), 24, e * (40 + rnd(i + n) * 110));
  if (d.s === "logo") { c.globalAlpha = e; c.lineWidth = 8; c.strokeStyle = d.b; c.beginPath(); c.arc(cx - 18, cy, 44, 0, TAU); c.stroke(); c.strokeStyle = "#222"; c.beginPath(); c.arc(cx + 18, cy, 44, 0, TAU); c.stroke(); c.globalAlpha = 1; }
  if (d.s === "box") { const s = 70 * e; c.fillStyle = d.b; c.beginPath(); c.moveTo(cx, cy - s); c.lineTo(cx + s, cy - s / 2); c.lineTo(cx, cy); c.lineTo(cx - s, cy - s / 2); c.fill(); c.fillStyle = "#c98a9a"; c.beginPath(); c.moveTo(cx - s, cy - s / 2); c.lineTo(cx, cy); c.lineTo(cx, cy + s); c.lineTo(cx - s, cy + s / 2); c.fill(); c.fillStyle = "#e5a9b8"; c.beginPath(); c.moveTo(cx + s, cy - s / 2); c.lineTo(cx, cy); c.lineTo(cx, cy + s); c.lineTo(cx + s, cy + s / 2); c.fill(); }
  if (d.s === "rings") for (let i = 1; i < 4; i++) { c.strokeStyle = `rgba(255,78,80,${.9 - i * .2})`; c.beginPath(); c.arc(cx, cy, i * 28 * e, 0, TAU); c.stroke(); }
  c.globalAlpha = seg(p, .5, .75); txt(c, d.t, cx, ay + ah * .76 - (1 - c.globalAlpha) * -10, d.t.length > 6 ? 36 : 44, d.dark ? "#222" : "#fff", 700, "center");
  c.globalAlpha = seg(p, .7, .9); box(c, ax + 50, ay + ah * .86, aw - 100, 5, d.dark ? "#222" : "rgba(255,255,255,.7)", 3); box(c, ax + 80, ay + ah * .9, aw - 160, 5, d.dark ? "#555" : "rgba(255,255,255,.5)", 3);
  c.restore();
  if (p > .6) { c.strokeStyle = "#31a8ff"; c.lineWidth = 1.5; c.strokeRect(ax + 28, ay + ah * .76 - 28, aw - 56, 56); [[28, -28], [aw - 28, -28], [28, 28], [aw - 28, 28]].forEach(q => box(c, ax + q[0] - 3, ay + ah * .76 + q[1] - 3, 6, 6, "#fff")); }
  box(c, 720, 30, 240, H - 30, "#222329"); txt(c, "LAYERS", 740, 52, 11, "#8a8c99", 700);
  ["Title text", "Shape", "Gradient fill", "Background"].forEach((l, i) => { if (p < .1 + i * .2 && i < 3) return; box(c, 730, 66 + i * 38, 220, 32, i === Math.floor(p * 4) % 4 ? "#2f4a6b" : "#2a2b33", 4); box(c, 738, 72 + i * 38, 20, 20, i % 2 ? d.a : d.b, 3); txt(c, l, 768, 82 + i * 38, 12, "#dde", 500); });
  txt(c, "SWATCHES", 740, 262, 11, "#8a8c99", 700);
  [d.a, d.b, "#ffd166", "#06d6a0", "#118ab2", "#ef476f"].forEach((s, i) => { box(c, 740 + i * 34, 280, 26, 26, s, 5); if (i === Math.floor(lt * 2.2) % 6) { c.strokeStyle = "#fff"; c.lineWidth = 2; rr(c, 737 + i * 34, 277, 32, 32, 6); c.stroke(); } });
  txt(c, d.n + ".psd @ 100%", 62, H - 14, 11, "#8a8c99", 500);
}

/* 2) VIDEO EDITING */
const GRADES = [["WARM", (c, x, y, w, h) => "rgba(255,150,50,.30)"], ["CINEMATIC", (c, x, y, w, h) => lg(c, x, y, x, y + h, "rgba(20,60,110,.45)", "rgba(10,20,40,.25)")], ["TEAL & GOLD", (c, x, y, w, h) => lg(c, x, y, x, y + h, "rgba(255,190,70,.32)", "rgba(0,160,170,.34)")]];
function scene(c, x, y, w, h, tt) {
  c.save(); rr(c, x, y, w, h, 4); c.clip();
  c.fillStyle = lg(c, x, y, x, y + h, "#ffb27a", "#c56a8a", "#4b3a7c"); c.fillRect(x, y, w, h);
  const sx = x + w * .6, sy = y + h * .46 + Math.sin(tt * .5) * 6, g = c.createRadialGradient(sx, sy, 4, sx, sy, 90);
  g.addColorStop(0, "#fff6d6"); g.addColorStop(.25, "rgba(255,220,150,.9)"); g.addColorStop(1, "rgba(255,180,120,0)"); c.fillStyle = g; c.fillRect(x, y, w, h);
  ["#6b4a8f", "#4a3470", "#2a1f4a"].forEach((col, l) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h); for (let i = 0; i <= w; i += 10) c.lineTo(x + i, y + h * (.62 + l * .1) - Math.sin((i + tt * (12 + l * 22)) * .018 + l * 2) * (22 + l * 8) - Math.sin((i + tt * 8) * .05) * 6); c.lineTo(x + w, y + h); c.fill(); });
  const gi = Math.floor(tt / 3) % 3, pi = (gi + 2) % 3, gp = seg(tt % 3, 0, .5);
  c.globalAlpha = 1 - gp; c.fillStyle = GRADES[pi][1](c, x, y, w, h); c.fillRect(x, y, w, h);
  c.globalAlpha = gp; c.fillStyle = GRADES[gi][1](c, x, y, w, h); c.fillRect(x, y, w, h); c.globalAlpha = 1;
  const k = ease(seg(tt % 3, .4, 1)); box(c, x, y + h * .78, 230 * k, 34, "rgba(0,0,0,.55)"); box(c, x, y + h * .78, 5, 34, "#54d6cf");
  c.globalAlpha = k; txt(c, "STORIES IN MOTION", x + 16, y + h * .78 + 17, 14, "#fff", 700); c.globalAlpha = 1;
  box(c, x, y, w, h * .07, "#000"); box(c, x, y + h * .93, w, h * .07, "#000");
  txt(c, GRADES[gi][0], x + w - 12, y + 24, 12, "#fff", 700, "right"); c.restore();
}
function drawVideo(c, t) {
  const wp = () => { box(c, 0, 0, W, H, lg(c, 0, 0, W, H, "#1a0b3b", "#0b3a4a")); [[200, 160, 260, "rgba(185,154,255,.35)"], [760, 420, 300, "rgba(84,214,207,.3)"]].forEach(o => { const g = c.createRadialGradient(o[0], o[1], 0, o[0], o[1], o[2]); g.addColorStop(0, o[3]); g.addColorStop(1, "transparent"); c.fillStyle = g; c.fillRect(0, 0, W, H); }); txt(c, "ORVANTA", W / 2, H / 2 - 10, 44, "rgba(255,255,255,.9)", 700, "center"); txt(c, "Video Workstation", W / 2, H / 2 + 30, 16, "rgba(255,255,255,.55)", 500, "center");
    for (let i = 0; i < 5; i++) box(c, 340 + i * 56, 530 - (i === 2 ? Math.abs(Math.sin(t * 5)) * 10 * seg(t, 1.2, 2.4) : 0), 44, 44, i === 2 ? "#9999ff" : "rgba(255,255,255,.18)", 11); };
  if (t < 2.6) { wp(); if (t > 2.2) { c.globalAlpha = seg(t, 2.2, 2.6); } else return; }
  const tt = Math.max(0, t - 2.6); box(c, 0, 0, W, H, "#121318"); box(c, 0, 0, W, 28, "#1b1c23");
  ["Edit", "Color", "Graphics", "Audio"].forEach((s, i) => txt(c, s, 16 + i * 62, 14, 12, i === 1 ? "#54d6cf" : "#99a", 600));
  scene(c, 20, 40, 600, 330, tt); box(c, 636, 40, 304, 330, "#1b1c23", 4); txt(c, "LUMETRI COLOR", 652, 60, 11, "#8a8c99", 700);
  ["Temperature", "Tint", "Contrast", "Saturation"].forEach((s, i) => { const v = .5 + Math.sin(tt * .8 + i * 1.7) * .35; txt(c, s, 652, 96 + i * 52, 12, "#ccd", 500); box(c, 652, 112 + i * 52, 270, 4, "#33343d", 2); box(c, 652, 112 + i * 52, 270 * v, 4, "#54d6cf", 2); c.fillStyle = "#fff"; c.beginPath(); c.arc(652 + 270 * v, 114 + i * 52, 6, 0, TAU); c.fill(); });
  box(c, 20, 388, 920, 202, "#17181e", 4); for (let i = 0; i < 24; i++) { box(c, 40 + i * 38, 396, 1, 8, "#555"); }
  const cl = [[0, .22, "#3b82f6", "Intro"], [.22, .5, "#8b5cf6", "Scene 02"], [.5, .78, "#14b8a6", "B-roll"], [.78, 1, "#f59e0b", "Outro"]];
  cl.forEach(q => { box(c, 40 + q[0] * 880 + 1, 440, (q[1] - q[0]) * 880 - 2, 42, q[2], 5); txt(c, q[3], 50 + q[0] * 880, 461, 11, "#fff", 600); box(c, 40 + q[0] * 880 + 1, 490, (q[1] - q[0]) * 880 - 2, 30, "rgba(84,214,207,.35)", 5); });
  box(c, 200, 412, 200, 22, "#c084fc", 5); txt(c, "Title / Motion graphic", 210, 423, 10, "#fff", 600);
  [230, 300, 370].forEach((kx, i) => { c.fillStyle = tt * 60 % 880 + 40 > kx ? "#ffd166" : "#fff"; c.save(); c.translate(kx, 423); c.rotate(Math.PI / 4); c.fillRect(-4, -4, 8, 8); c.restore(); });
  for (let i = 0; i < 90; i++) box(c, 42 + i * 9.8, 556 - (3 + rnd(i) * 14), 5, (3 + rnd(i) * 14) * 2, "rgba(84,214,207,.55)", 2);
  const px = 40 + ((tt * .075) % 1) * 880; box(c, px - 1, 392, 2, 190, "#ff4d4d"); c.fillStyle = "#ff4d4d"; c.beginPath(); c.moveTo(px - 7, 392); c.lineTo(px + 7, 392); c.lineTo(px, 404); c.fill(); c.globalAlpha = 1;
}

/* 3) WEB DEVELOPMENT */
const CODE = [
  [["<section ", "#7ee7ff"], ["class=", "#c792ea"], ['"hero"', "#c3e88d"], [">", "#7ee7ff"]],
  [["  <h1>", "#7ee7ff"], ["We build the web", "#eee"], ["</h1>", "#7ee7ff"]],
  [["  <button ", "#7ee7ff"], ["class=", "#c792ea"], ['"cta"', "#c3e88d"], [">Start</button>", "#7ee7ff"]],
  [["</section>", "#7ee7ff"]],
  [[".cards ", "#ffcb6b"], ["{ display: grid; gap: 16px }", "#eee"]],
  [["const ", "#c792ea"], ["app ", "#eee"], ["= ", "#89ddff"], ["render(page);", "#82aaff"]]
];
function drawWeb(c, t) {
  const ide = t > 3.4;
  if (!ide || t < 3.8) {
    box(c, 0, 0, W, H, "#0a0e1f"); const g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, 520); g.addColorStop(0, "rgba(84,214,207,.22)"); g.addColorStop(1, "transparent"); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = "rgba(255,255,255,.12)"; for (let x = 20; x < W; x += 30) for (let y = 20; y < H; y += 30) c.fillRect(x, y, 2, 2);
    const a = ease(seg(t, .5, 1.5)); c.globalAlpha = a; c.save(); c.translate(0, (1 - a) * 18);
    txt(c, "SAAD IMRAN", W / 2, H / 2 - 24, 72, "#fff", 700, "center"); box(c, W / 2 - 40, H / 2 + 24, 80, 3, "#54d6cf", 2); txt(c, "Developer", W / 2, H / 2 + 62, 26, "#75e8df", 500, "center"); c.restore(); c.globalAlpha = 1;
    if (!ide) return; c.globalAlpha = seg(t, 3.4, 3.8);
  }
  const tt = t - 3.4; box(c, 0, 0, W, H, "#0f111a"); box(c, 0, 0, W, 28, "#161926"); [0, 1, 2].forEach(i => { c.fillStyle = ["#ff5f57", "#febc2e", "#28c840"][i]; c.beginPath(); c.arc(16 + i * 18, 14, 5, 0, TAU); c.fill(); });
  txt(c, "index.html — Visual Studio Code", W / 2 - 80, 14, 12, "#8a90a8", 500);
  box(c, 0, 28, 170, H - 28, "#12141f"); ["src", "  index.html", "  style.css", "  app.js", "public"].forEach((s, i) => txt(c, s, 16, 56 + i * 26, 12, i === 1 ? "#54d6cf" : "#8a90a8", 500));
  let chars = Math.floor(tt * 26), typed = 0;
  CODE.forEach((ln, i) => { let x = 200; txt(c, String(i + 1), 184, 62 + i * 30, 12, "#444b66", 500, "right"); ln.forEach(([s, col]) => { const k = Math.min(s.length, Math.max(0, chars)); chars -= s.length; if (k > 0) { c.font = '500 15px "Courier New",monospace'; c.fillStyle = col; c.textAlign = "left"; c.fillText(s.slice(0, k), x, 62 + i * 30); x += c.measureText(s.slice(0, k)).width; } }); if (chars > 0) typed = i + 1; });
  if (Math.floor(tt * 2) % 2 === 0) box(c, 210, 52 + Math.min(typed, 5) * 30, 2, 18, "#54d6cf");
  box(c, 580, 44, 360, 540, "#fff", 8); box(c, 580, 44, 360, 26, "#e9ecf3"); txt(c, "localhost:3000", 600, 57, 11, "#667", 500);
  const v = i => ease(seg(typed + 0, i, i + 1)); c.save(); rr(c, 580, 70, 360, 514, 0); c.clip();
  c.globalAlpha *= v(.4); box(c, 580, 70, 360, 36, "#111827"); txt(c, "Studio", 596, 88, 13, "#fff", 700);
  c.globalAlpha = 1; if (typed >= 2) { box(c, 580, 106, 360, 200, lg(c, 580, 106, 940, 306, "#6d5dfc", "#54d6cf")); txt(c, "We build the web", 760, 190, 28, "#fff", 700, "center"); }
  if (typed >= 3) box(c, 700, 222, 120, 36, "#fff", 18), txt(c, "Start", 760, 240, 14, "#111", 700, "center");
  if (typed >= 5) for (let i = 0; i < 3; i++) box(c, 596 + i * 114, 330, 104, 120 * ease(seg(tt, 4.2 + i * .3, 5 + i * .3)), ["#fde68a", "#bfdbfe", "#fbcfe8"][i], 10);
  if (typed >= 6) box(c, 580, 540, 360, 44, "#111827"); c.restore();
}

/* 4) AI STUDIO */
function drawAI(c, t) {
  box(c, 0, 0, W, H, lg(c, 0, 0, W, H, "#06060f", "#0d1330"));
  [[84, 214, 207], [185, 154, 255], [217, 184, 121]].forEach((q, k) => { c.strokeStyle = `rgba(${q},.22)`; c.lineWidth = 1.5; c.beginPath(); for (let x = 0; x <= W; x += 8) { const y = 300 + Math.sin(x * .011 + t * (1 + k * .4) + k * 2) * (40 + k * 22); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
  const N = [[40, 70, 230, 110, "PROMPT"], [330, 240, 200, 100, "MODEL"], [40, 390, 230, 100, "STYLE"], [620, 80, 300, 420, "OUTPUT"]];
  [[0, 1], [2, 1], [1, 3]].forEach(([a, b], i) => { const A = N[a], B = N[b], x0 = A[0] + A[2], y0 = A[1] + A[3] / 2, x1 = B[0], y1 = B[1] + B[3] / 2; c.strokeStyle = "rgba(84,214,207,.45)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + 90, y0, x1 - 90, y1, x1, y1); c.stroke(); const u = (t * .45 + i * .33) % 1, m = 1 - u; const px = m * m * m * x0 + 3 * m * m * u * (x0 + 90) + 3 * m * u * u * (x1 - 90) + u * u * u * x1, py = m * m * m * y0 + 3 * m * m * u * y0 + 3 * m * u * u * y1 + u * u * u * y1; c.fillStyle = "#e8ffff"; c.shadowColor = "#54d6cf"; c.shadowBlur = 14; c.beginPath(); c.arc(px, py, 5, 0, TAU); c.fill(); c.shadowBlur = 0; });
  N.forEach(n => { box(c, n[0], n[1], n[2], n[3], "rgba(18,24,48,.92)", 14); c.strokeStyle = "rgba(84,214,207,.5)"; c.lineWidth = 1.5; rr(c, n[0], n[1], n[2], n[3], 14); c.stroke(); txt(c, n[4], n[0] + 16, n[1] + 20, 11, "#75e8df", 700); });
  const P = "a neon city at dusk, cinematic"; txt(c, P.slice(0, Math.min(P.length, Math.floor(t * 9) % (P.length + 14))) + (Math.floor(t * 2) % 2 ? "|" : ""), 56, 120, 14, "#e8ecff", 500);
  ["neon", "3D", "cine"].forEach((s, i) => { box(c, 56 + i * 70, 430, 62, 26, i === Math.floor(t) % 3 ? "#54d6cf" : "#2a3358", 13); txt(c, s, 87 + i * 70, 443, 11, i === Math.floor(t) % 3 ? "#06121a" : "#ccd", 700, "center"); });
  c.save(); c.translate(430, 290); c.rotate(t); c.strokeStyle = "#b99aff"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 26, 0, TAU * .75); c.stroke(); c.restore(); c.fillStyle = "#54d6cf"; c.beginPath(); c.arc(430, 290, 8 + Math.sin(t * 4) * 2, 0, TAU); c.fill();
  const u = (t % 9) / 9, pr = ease(seg(u, .12, .6)), fx = 640, fy = 110, fw = 260, fh = 340;
  box(c, fx, fy, fw, fh, "#0a0f22", 10);
  c.save(); rr(c, fx, fy, fw, fh, 10); c.clip(); c.globalAlpha = ease(seg(u, .55, .85));
  box(c, fx, fy, fw, fh, lg(c, fx, fy, fx, fy + fh, "#2b1055", "#ff5fa2", "#ffb86b")); for (let i = 0; i < 9; i++) { const bh = 60 + rnd(i) * 150; box(c, fx + i * 30, fy + fh - bh, 26, bh, "#0b0720"); for (let k = 0; k < bh / 22; k++) box(c, fx + i * 30 + 6, fy + fh - bh + 8 + k * 20, 4, 6, rnd(i * 9 + k) > .5 ? "#54d6cf" : "#ffd166"); } c.restore();
  for (let i = 0; i < 70; i++) { const sx = 40 + rnd(i) * 880, sy = 60 + rnd(i + 99) * 480, tx = fx + rnd(i + 5) * fw, ty = fy + rnd(i + 7) * fh; c.fillStyle = `rgba(117,232,223,${(1 - seg(u, .55, .8)) * .9})`; c.beginPath(); c.arc(sx + (tx - sx) * pr, sy + (ty - sy) * pr, 2, 0, TAU); c.fill(); }
  txt(c, u < .6 ? `GENERATING… ${Math.round(pr * 100)}%` : "READY ✓", fx + fw / 2, fy + fh + 26, 13, "#75e8df", 700, "center");
}

const DRAW = { design: drawDesign, video: drawVideo, web: drawWeb, ai: drawAI };
const DEPTS = [["Video Editing", "video"], ["Graphic Design", "design"], ["Web Development", "web"], ["AI Studio", "ai"]];

/* Monitor instances + controller */
const mons = []; let cur = null, last = 0, inView = true, px = 0, py = 0;
function build(art, i) {
  const mode = art.dataset.hmMode, sc = innerWidth < 760 ? 1 : 4 / 3;
  art.innerHTML = `<div class="hm-stage"><div class="hm-rig"><div class="hm-mon"><i class="hm-edge e1"></i><i class="hm-edge e2"></i><i class="hm-edge e3"></i><div class="hm-bezel"><canvas width="${W * sc}" height="${H * sc}" aria-label="${mode} workspace preview"></canvas><div class="hm-shine"></div><i class="hm-led"></i></div></div><div class="hm-neck"></div><div class="hm-base"></div><div class="hm-shadow"></div></div></div>
  <div class="hm-bar" role="group" aria-label="Choose studio mode">${DEPTS.map((d, k) => `<button type="button" class="hm-btn" data-dept="${k}">${d[0]}</button>`).join("")}<button type="button" class="hm-btn hm-auto is-on" aria-pressed="true">Auto-Play</button></div>`;
  const cv = art.querySelector("canvas"), ctx = cv.getContext("2d");
  if (!ctx) { art.classList.add("hm-fail"); return null; }
  ctx.scale(sc, sc);
  const m = { art, ctx, rig: art.querySelector(".hm-rig"), draw: t => DRAW[mode](ctx, t), t0: 0, idx: i * 2 + 1 };
  art.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.dept) window.OrvantaHero && OrvantaHero.show(b.dataset.dept * 2 + 1); else window.OrvantaHero && OrvantaHero.setAuto(!OrvantaHero.auto); });
  return m;
}
function sync(index, auto) {
  document.querySelectorAll(".hm-btn[data-dept]").forEach(b => b.classList.toggle("is-on", +b.dataset.dept === index >> 1));
  document.querySelectorAll(".hm-auto").forEach(b => { b.classList.toggle("is-on", auto); b.setAttribute("aria-pressed", auto); b.textContent = auto ? "Auto-Play" : "Manual"; });
}
function tick(now) {
  requestAnimationFrame(tick);
  if (!cur || document.hidden || !inView || now - last < 33) return; last = now;
  const t = Math.max(0, (now - cur.t0) / 1000), s = now / 1000;
  cur.rig.style.transform = `rotateY(${Math.sin(s * .5) * 4 + px * 8}deg) rotateX(${-2 + Math.cos(s * .4) * 2 - py * 5}deg) translateY(${Math.sin(s * .8) * 4}px)`;
  try { cur.draw(t); } catch (e) { cur.art.classList.add("hm-fail"); cur = null; }
}
function init() {
  document.querySelectorAll(".hero-3d-layer .hm-art").forEach((a, i) => { const m = build(a, i); if (m) mons.push(m); });
  if (!mons.length) return;
  window.addEventListener("orvanta:herochange", e => { cur = mons.find(m => m.idx === e.detail.index) || null; if (cur) cur.t0 = performance.now() + 700; sync(e.detail.index, !window.OrvantaHero || OrvantaHero.auto); });
  window.addEventListener("orvanta:heroauto", e => sync(window.OrvantaHero ? OrvantaHero.index : 1, e.detail.auto));
  window.addEventListener("pointermove", e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });
  const hero = document.getElementById("home"); if (hero && "IntersectionObserver" in window) new IntersectionObserver(en => inView = en[0].isIntersecting, { threshold: .05 }).observe(hero);
  requestAnimationFrame(tick);
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();