// איור איזומטרי אינטראקטיבי: הלב כמשאבה כפולה. בנייה: node build.mjs [--light]
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SKILL = process.env.ANATOMY_DIR ?? join(homedir(), ".claude/skills/anatomy");
const load = (file) => import(pathToFileURL(join(SKILL, file)).href);
const k = await load("kit/iso-kit.mjs");
const T = await load("kit/tube.mjs");
const G = await load("kit/lathe.mjs");
const { kitScript } = await load("scripts/inline-kit.mjs");
const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--light") ? "light" : "dark";

const WIDTH = 660, HEIGHT = 470;
const PLATE = { x: -122, y: -92, w: 280, d: 198, r: 10 };
const P = k.fitProjection([...k.boxCorners(PLATE, -17, 0), [-62, -44, 122], [62, -44, 122]], WIDTH, HEIGHT, { pad: 26, azimuth: 54, elevation: 36 });
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const slab = (plan, z, h, tone = "mid", bevel = 0.6, extra = {}) => S(k.slabOf(plan, z, h, P, 4, bevel), { tone, ...extra });
const cyl = (x, y, r, z, h, tone = "mid", extra = {}, bevel = 0.6) => S(k.cylinder(x, y, r, z, h, P, 36, bevel), { tone, ...extra });

// ארבעת החדרים: עליות מורמות מאחור, חדרים מלפנים
const CH = {
  ra: { x: -62, y: -44, r: 17, z: 54, arm: 108, post: [-62, -68] },
  la: { x: 62, y: -44, r: 17, z: 54, arm: 108, post: [62, -68] },
  rv: { x: -62, y: 28, r: 21, z: 18, arm: 98, post: [-90, 28], wall: 2 },
  lv: { x: 62, y: 28, r: 23, z: 18, arm: 98, post: [92, 28], wall: 6 },
};
const DIAL = [130, -36];

function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -17, 12, P)}"/>`];
  for (const [x, y] of k.corners(PLATE, 20).sort((a, b) => k.depthOf([...a, 0], P) - k.depthOf([...b, 0], P))) out.push(cyl(x, y, 7, -17, 1.6, "lo", {}, 0), cyl(x, y, 5.4, -15.4, 3.4, "mid", {}, 0));
  out.push(S(k.slabOf(PLATE, -12, 12, P, 8, 1.6), { tone: "mid" }), L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 11);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }), D(screws.map(([x, y]) => at([x, y, 0]))));
  const strip = { x: -90, y: 90, w: 210, d: 8, r: 1 };
  out.push(slab(strip, 0, 0.6, "lo", 0, { crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [2, 3.8], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  return out.join("");
}

const ROUTES = {
  ra_rv: { pts: [[-62, -44], [-62, 28]], blood: "poor" },
  rv_lung: { pts: [[-62, 28], [-28, 28], [-28, -78], [0, -78]], blood: "poor" },
  lung_la: { pts: [[0, -78], [30, -78], [30, -44], [62, -44]], blood: "rich" },
  la_lv: { pts: [[62, -44], [62, 28]], blood: "rich" },
  lv_body: { pts: [[62, 28], [62, 68], [0, 68]], blood: "rich", front: true },
  body_ra: { pts: [[0, 68], [-102, 68], [-102, 58]], blood: "poor", front: true, caps: [true, false] },
  body_ra2: { pts: [[-102, 58], [-102, -44], [-62, -44]], blood: "poor", caps: [false, true] },
};
const route3 = (name) => G.fillet(ROUTES[name].pts.map(([x, y]) => [x, y, 9]), 8);
function pipes(front) {
  const names = Object.keys(ROUTES).filter((n) => Boolean(ROUTES[n].front) === front);
  const pieces = names.flatMap((n) => T.tubePieces(route3(n), 4.5, P, { maxLength: 14, caps: ROUTES[n].caps ?? true })).sort((a, b) => k.depthOf(a.mid, P) - k.depthOf(b.mid, P));
  const flows = names.map((n) => `<path class="iso-line flow" data-blood="${ROUTES[n].blood}" data-flow-name="${n}" data-free="" d="${k.pathOf(route3(n).map(([x, y, z]) => at([x, y, z + 4.5])))}"/>`);
  return pieces.map((p) => T.tubeSvg(p, { tone: "mid" })).join("") + flows.join("");
}
const valve = (name, x, y) => cyl(x, y, 8, 3, 11, "mid") + L(k.ring(x, y, 5, 14, P, 24), { tone: "lo" }) + `<g data-valve="${name}">${D([at([x, y, 14])], { size: 2.6, tone: "lit" })}</g>`;

// אחורי כל חדר: בסיס, עמוד וזרוע. המפוח עצמו נבנה בדפדפן לפי הנפח
function station(name) {
  const c = CH[name], [px, py] = c.post;
  const behind = k.depthOf([px, py, 0], P) < k.depthOf([c.x, c.y, 0], P);
  const post = cyl(px, py, 7, 0, 4) + cyl(px, py, 3.6, 4, c.arm - 4, "mid", { crease: "none" }) + L(k.sideArc(px, py, 3.6, c.arm - 24, P, 16), { tone: "faint" });
  const base = [];
  if (c.z > 20) base.push(cyl(c.x, c.y, 9, 0, 6), cyl(c.x, c.y, 6, 6, c.z - 14, "mid", { crease: "none" }));
  base.push(cyl(c.x, c.y, c.r + 4, c.z > 20 ? c.z - 8 : 0, c.z > 20 ? 8 : c.z, "mid", {}, 1.2));
  base.push(D([0.5, 1.6, 2.7].map((a) => at([c.x + Math.cos(a) * (c.r + 2), c.y + Math.sin(a) * (c.r + 2), c.z])), { size: 0.8 }));
  const along = px === c.x;
  const arm = slab(along ? { x: c.x - 4, y: py - 4, w: 8, d: c.y - py + 9, r: 3 } : { x: Math.min(px, c.x) - 4, y: c.y - 4, w: Math.abs(px - c.x) + 8, d: 8, r: 3 }, c.arm, 6, "mid", 0.8) + D([at([px, py, c.arm + 6]), at([c.x, c.y, c.arm + 6])], { size: 1 });
  const moving = `<g data-bellows="${name}"></g>`;
  return (behind ? post : "") + base.join("") + moving + arm + (behind ? "" : post);
}

function organ(x, y, w, label) {
  const out = [slab({ x: x - w / 2, y: y - 11, w, d: 22, r: 4 }, 0, 19, "mid", 1)];
  for (let i = -w / 2 + 6; i < w / 2 - 3; i += 6) out.push(slab({ x: x + i - 1, y: y - 9, w: 2, d: 18, r: 0.8 }, 19, 5, "mid", 0.3));
  out.push(slab({ x: x - 13, y: y - 6, w: 26, d: 12, r: 2 }, 24, 3, "hi", 0.5));
  out.push(k.faceTextSvg(k.topMatrix([x, y + 3], 27, P, "x"), label, { size: 9, tone: "hi", anchor: "middle" }));
  return out.join("");
}

function gauge(name, x, y) {
  return cyl(x, y, 5, 0, 8) + cyl(x, y, 17, 8, 7, "hi", { crease: "lo" }, 0.8) + L(k.ring(x, y, 14.5, 15, P, 48), { tone: "lo" })
    + (() => { const t = k.radialTicks(x, y, 14, 25, 5, 15, [1.3, 2.8], P, Math.PI * 0.75, Math.PI * 1.5); return L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" }); })()
    + `<path class="iso-line" data-tone="lit" data-free="start" style="stroke-width:1.2" data-needle="${name}" d=""/>` + D([at([x, y, 15])], { size: 1.4, tone: "hi" });
}

const nodeDial = () => cyl(...DIAL, 12, 0, 6) + cyl(...DIAL, 6, 6, 22, "mid", { crease: "none" }) + cyl(...DIAL, 25, 28, 9, "hi", { crease: "lo" }, 1)
  + L(k.knurl(...DIAL, 25, 33, 37, 90, P, 0.3), { tone: "lo" }) + L(k.ring(...DIAL, 22, 37, P, 64), { tone: "lo" }) + `<g data-part="clock"></g>`;

const GAUGES = { right: [-68, 82], left: [100, 72] };
const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "A heart drawn as a twin bellows pump on a bench. Two raised atria feed two ventricles; the right one pumps to the lungs and the left one to the body. A timer dial stands for the sinus node.",
  body: [
    plate(), pipes(false), organ(0, -76, 46, "ריאות"), valve("av1", -62, -8), valve("av2", 62, -8), valve("out1", -28, 2),
    station("ra"), station("la"), station("rv"), station("lv"), nodeDial(),
    pipes(true), valve("out2", 62, 55), organ(14, 68, 50, "גוף"), gauge("right", ...GAUGES.right), gauge("left", ...GAUGES.left),
  ],
});

const live = `
const P = ${JSON.stringify(P)}, CH = ${JSON.stringify(CH)}, DIAL = ${JSON.stringify(DIAL)}, GAUGES = ${JSON.stringify(GAUGES)};
const SLOW = 3, STROKE = 70;
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg");
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const ease = (f) => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, f)))) / 2;
const mix = (a, b, f) => a + (b - a) * f;
// המודל: זמני הפעימה (קירוב), נפחים במ"ל, לחצים במ"מ כספית
function beat(bpm) { const T = 60 / bpm, s = Math.sqrt(T / 0.8); return { T, a: 0.1 * s, v: 0.3 * s, rest: T - 0.4 * s }; }
function state(t, b) {
  if (t < b.a) { const f = ease(t / b.a); return { atr: mix(60, 42, f), ven: mix(102, 120, f), phase: "a", f }; }
  if (t < b.a + b.v) { const f = (t - b.a) / b.v; return { atr: mix(42, 80, ease(f)), ven: mix(120, 50, ease(f)), phase: "v", f }; }
  const f = (t - b.a - b.v) / b.rest; return { atr: mix(80, 60, ease(f)), ven: mix(50, 102, ease(f * 1.25)), phase: "r", f };
}
function pressure(t, b, low, high) {
  const end = low + (high - low) * Math.sin(Math.PI * 0.75);
  if (t >= b.a && t < b.a + b.v) return low + (high - low) * Math.sin(Math.PI * 0.75 * (t - b.a) / b.v);
  const since = t >= b.a + b.v ? t - b.a - b.v : t + b.rest;
  return mix(end, low, since / (b.rest + b.a));
}
const cylinderSvg = (x, y, r, z, h, tone, lit) => solidSvg(cylinder(x, y, r, z, h, P, 36, 0.5), { tone, lit });
function bellows(name, volume, squeezing) {
  const c = CH[name], h = volume * (name[1] === "v" ? 0.5 : 0.4), n = 6, step = h / n, wall = c.wall || 0;
  let out = "";
  for (let i = 0; i < n; i++) out += cylinderSvg(c.x, c.y, i % 2 ? c.r - 4 + wall / 2 : c.r, c.z + i * step, step, "mid");
  const top = c.z + h;
  out += cylinderSvg(c.x, c.y, c.r + 1.5, top, 5, "hi", squeezing);
  out += dotsSvg([0, 2.1, 4.2].map((a) => iso([c.x + Math.cos(a) * (c.r - 4), c.y + Math.sin(a) * (c.r - 4), top + 5], P)), { size: 0.8 });
  out += cylinderSvg(c.x, c.y, 5, top + 5, 4, "mid") + cylinderSvg(c.x, c.y, 2.4, top + 9, Math.max(0.5, c.arm - top - 9), "hi");
  return out;
}
const needle = (x, y, z, angle, len) => pathOf([iso([x - Math.cos(angle) * 3, y - Math.sin(angle) * 3, z], P), iso([x + Math.cos(angle) * len, y + Math.sin(angle) * len, z], P)]);
function clockFace(t, b) {
  const [x, y] = DIAL, angle = (s) => -Math.PI / 2 + (s / b.T) * Math.PI * 2;
  const arc = (from, to, r) => pathOf(Array.from({ length: 25 }, (_, i) => { const a = angle(mix(from, to, i / 24)); return iso([x + Math.cos(a) * r, y + Math.sin(a) * r, 37], P); }));
  const band = (from, to, color) => '<path fill="none" stroke="' + color + '" stroke-width="4" d="' + arc(from + b.T * 0.006, to - b.T * 0.006, 17) + '"/>';
  return band(0, b.a, "#e0a526") + band(b.a, b.a + b.v, "#e5534b") + band(b.a + b.v, b.T, "#3fa66b") +
    '<path class="iso-line" data-tone="lit" style="stroke-width:1.6" d="' + needle(x, y, 37.5, angle(t), 21) + '"/>' +
    dotsSvg([iso([x, y, 37.5], P)], { size: t < 0.05 ? 3.6 : 1.8, tone: "lit" });
}
let bpm = 75, goal = 75, phase = 0, veins = 0, arteries = 0, inflow = 0, last = 0, frame = 0, visible = false, idle = 0;
function draw() {
  const b = beat(bpm), t = phase * b.T, s = state(t, b);
  for (const name of ["ra", "la", "rv", "lv"]) svg.querySelector('[data-bellows="' + name + '"]').innerHTML = bellows(name, name[1] === "v" ? s.ven : s.atr, s.phase === (name[1] === "v" ? "v" : "a"));
  for (const n of ["av1", "av2"]) svg.querySelector('[data-valve="' + n + '"]').style.opacity = s.phase === "v" ? 0.08 : 1;
  for (const n of ["out1", "out2"]) svg.querySelector('[data-valve="' + n + '"]').style.opacity = s.phase === "v" ? 1 : 0.08;
  for (const el of svg.querySelectorAll("[data-flow-name]")) {
    const n = el.dataset.flowName;
    el.style.strokeDashoffset = -(n === "ra_rv" || n === "la_lv" ? inflow : n === "rv_lung" || n === "lv_body" ? arteries : veins);
  }
  for (const [name, low, high] of [["right", 10, 25], ["left", 80, 120]]) {
    const p = pressure(t, b, low, high);
    svg.querySelector('[data-needle="' + name + '"]').setAttribute("d", needle(...GAUGES[name], 15.3, Math.PI * (0.75 + 1.5 * p / 140), 12.5));
  }
  svg.querySelector('[data-part="clock"]').innerHTML = clockFace(t, b);
  const text = "\\u2066" + Math.round(bpm) + "\\u2069 פעימות בדקה · \\u2066" + (bpm * STROKE / 1000).toFixed(1) + " L\\u2069 בדקה · מנוחה \\u2066" + b.rest.toFixed(2) + " s\\u2069";
  if (readout.textContent !== text) readout.textContent = text;
  stage.setAttribute("aria-valuenow", String(Math.round(bpm)));
  stage.setAttribute("aria-valuetext", text);
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60; last = now;
  bpm += (goal - bpm) * (1 - Math.exp(-dt / 0.4));
  const b = beat(bpm), before = state(phase * b.T, b);
  phase = (phase + dt / (b.T * SLOW)) % 1;
  const after = state(phase * b.T, b);
  if (before.phase !== "v" && after.phase !== "v") inflow += Math.max(0, after.ven - before.ven) * 1.2;
  if (after.phase === "v") arteries += Math.max(0, before.ven - after.ven) * 1.2;
  veins += dt * bpm * 0.3;
  draw();
  frame = visible && !still.matches ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible && !still.matches) { last = 0; frame = requestAnimationFrame(tick); } };
const steer = (v) => { goal = Math.max(50, Math.min(150, v)); if (still.matches) { bpm = goal; draw(); } clearTimeout(idle); idle = setTimeout(() => { goal = 75; if (still.matches) { bpm = 75; draw(); } }, 6000); run(); };
new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) run(); }).observe(stage);
const point = (e) => { const r = svg.getBoundingClientRect(); steer(50 + ((e.clientX - r.left) / r.width - 0.15) / 0.7 * 100); };
stage.addEventListener("pointermove", point);
stage.addEventListener("pointerdown", point);
stage.addEventListener("keydown", (e) => {
  const step = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10, Home: -100, End: 100 }[e.key];
  if (step === undefined) return;
  e.preventDefault(); steer(goal + step);
});
if (still.matches) phase = 0.2;
draw();
`;

const body = k.plateHtml({
  fig: "Fig 1", title: "הלב: משאבה כפולה", hint: "הזיזו ימינה כדי להאיץ את הדופק", readout: "75",
  keys: [{ mark: "lit", label: "החלק שמתכווץ ברגע זה" }, { mark: "raised", label: "עליות (מורמות), חדרים, שסתומים" }],
  caption: "צד שמאל באיור שולח דם לריאות, צד ימין באיור שולח דם לכל הגוף (זה הלב הימני והשמאלי). המחוגים מודדים לחץ דם: כ-25/10 לריאות, 120/80 לגוף. כחול: דם דל בחמצן. אדום: דם עשיר בחמצן. בשעון הקוצב: צהוב = העליות מתכווצות, אדום = החדרים מתכווצים, ירוק = מנוחה. מוצג בהאטה פי 3; זמנים ולחצים מקורבים, 70 מ\"ל לפעימה.",
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Heart rate: arrow keys change it" aria-valuemin="50" aria-valuemax="150" aria-valuenow="75">${svg}</div>`,
});
const css = `<style>.iso-legend,.iso-plate-corner{direction:rtl}.iso .iso-line.flow{stroke-width:2.2;stroke-dasharray:5 7;stroke-linecap:round}.iso .iso-line.flow[data-blood="poor"]{stroke:#4f86e8}.iso .iso-line.flow[data-blood="rich"]{stroke:#e5534b}</style>`;
const file = theme === "light" ? "heart-light.html" : "heart.html";
writeFileSync(join(HERE, file), k.pageHtml({ title: "איך הלב עובד", theme, body, script: kitScript() + live }).replace('<html lang="en">', '<html lang="he">').replace("</head>", css + "</head>"));
console.log("wrote", file);
