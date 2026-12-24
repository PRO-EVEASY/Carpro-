// איור איזומטרי אינטראקטיבי: איך עובד בלם דיסק. בנייה: node build.mjs [--light]
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SKILL = process.env.ANATOMY_DIR ?? join(homedir(), ".claude/skills/anatomy");
const load = (file) => import(pathToFileURL(join(SKILL, file)).href);
const k = await load("kit/iso-kit.mjs");
const G = await load("kit/lathe.mjs");
const T = await load("kit/tube.mjs");
const { kitScript } = await load("scripts/inline-kit.mjs");

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--light") ? "light" : "dark";

// המודל: כל המספרים בכרטיס נגזרים מכאן (בלי מגבר בלם)
const MODEL = { maxFoot: 200, lever: 4, masterMm: 20, pistonMm: 48, mu: 0.4 };

const WIDTH = 640, HEIGHT = 430;
const PLATE = { x: -176, y: -62, w: 270, d: 124, r: 9 };
const Z = 84, R = 58, GAP = 7;
const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [0, -36, Z + R + 14], [R, 0, Z], [-160, 0, 112]],
  WIDTH, HEIGHT, { pad: 34, azimuth: 34 },
);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const slab = (plan, z, h, tone = "mid", bevel = 0.6, extra = {}) => S(k.slabOf(plan, z, h, P, 4, bevel), { tone, ...extra });
const Y = G.frameAlong([0, 0, Z], [0, 1, 0]); // ציר הגלגל
const yDisc = (s0, s1, r, o = {}) => G.disc(s0, s1, r, Y, P, o);
const circle = (s, r) => G.circleOf(Y, s, r, P, 80);
const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([...a, 0], P) - k.depthOf([...b, 0], P));
const sector = (r0, r1, half) => {
  const pts = [];
  for (let i = 0; i <= 14; i++) { const a = Math.PI / 2 - half + (2 * half * i) / 14; pts.push([r1 * Math.cos(a), r1 * Math.sin(a)]); }
  for (let i = 14; i >= 0; i--) { const a = Math.PI / 2 - half + (2 * half * i) / 14; pts.push([r0 * Math.cos(a), r0 * Math.sin(a)]); }
  return pts;
};

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -17, 12, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 20))) {
    out.push(S(k.cylinder(x, y, 7, -17, 1.6, P, 28), { tone: "lo" }), S(k.cylinder(x, y, 5.4, -15.4, 3.4, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -12, 12, P, 8, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 11);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }), D(screws.map(([x, y]) => at([x, y, 0]))));
  const strip = { x: -150, y: 40, w: 220, d: 8, r: 1 };
  out.push(slab(strip, 0, 0.6, "lo", 0, { crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 4, 5, strip.y + 0.8, 0.6, [2, 3.8], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  return out.join("");
}

// המעמד שנושא את ציר הדיסק
function stand() {
  const out = [];
  out.push(slab({ x: -26, y: -46, w: 52, d: 30, r: 4 }, 0, 6));
  out.push(D([[-20, -40], [20, -40], [-20, -22], [20, -22]].map(([x, y]) => at([x, y, 6])), { size: 0.7 }));
  out.push(slab({ x: -11, y: -36, w: 22, d: 14, r: 3 }, 6, Z - 4));
  out.push(S(G.disc(-24, -5, 15, Y, P), { tone: "mid" }), L(circle(-10, 15), { tone: "faint" }));
  return out.join("");
}

// זרוע הקליפר ובית הבוכנה האחורי
function rearCaliper() {
  return [
    S(G.disc(-34, -18, 14, G.frameAlong([0, 0, Z + 46], [0, 1, 0]), P), { tone: "mid" }),
    slab({ x: -7, y: -34, w: 14, d: 16, r: 2 }, Z + 56, 8),
  ].join("");
}
const pad = (s0, s1, tone) => S(G.prismOf(Y, sector(36, 55, 0.46), s0, s1, P), { tone, lit: tone === "hi" });
const rearPad = () => pad(-12, -8, "mid") + pad(-8, -5, "hi");

function discBody() {
  const out = [S(yDisc(-5, 5, R), { tone: "hi", crease: "lo" })];
  out.push(L(circle(0, R), { tone: "faint" }), L(circle(5, R - 3), { tone: "lo" }), L(circle(5, 31), { tone: "mid" }), L(circle(5, 28), { tone: "faint" }));
  out.push(`<g data-part="holes"></g>`);
  out.push(S(yDisc(5, 10, 24), { tone: "mid" }), L(circle(10, 21), { tone: "faint" }));
  out.push(S(yDisc(10, 16, 10), { tone: "mid" }));
  out.push(`<g data-part="studs"></g>`);
  return out.join("");
}

const bridge = () => [
  slab({ x: -9, y: -32, w: 18, d: 80, r: 4 }, Z + 62, 9, "mid", 1.2),
  L([-4, 4].map((x) => k.lineOnTop([x, -26], [x, 28], Z + 71, P)).join(""), { tone: "faint", free: true }),
  D([[-5, -24], [5, -24], [-5, 40], [5, 40]].map(([x, y]) => at([x, y, Z + 71])), { size: 1 }),
].join("");

const HOUSE = G.frameAlong([0, 0, Z + 46], [0, 1, 0]);
const frontPad = () => pad(5 + GAP, 8 + GAP, "hi") + pad(8 + GAP, 12 + GAP, "mid");
const piston = () => S(G.disc(12 + GAP, 44, 8, HOUSE, P), { tone: "hi", lit: true }) + L(G.circleOf(HOUSE, 15 + GAP, 8, P, 40), { tone: "lo" });
function frontHousing() {
  const out = [];
  out.push(S(G.disc(36, 50, 14, HOUSE, P), { tone: "mid" }));
  out.push(L(G.circleOf(HOUSE, 40, 14, P, 48), { tone: "faint" }), L(G.circleOf(HOUSE, 50, 10, P, 48), { tone: "lo" }));
  const bolts = [0, 1, 2, 3].map((i) => at(G.pointOf(HOUSE, 50, 12, Math.PI / 4 + (i * Math.PI) / 2)));
  out.push(D(bolts, { size: 0.9 }));
  out.push(slab({ x: -7, y: 36, w: 14, d: 12, r: 2 }, Z + 56, 8));
  return out.join("");
}

// דוושה, משאבה ראשית ומיכל נוזל
const M = G.frameAlong([-112, 0, 30], [1, 0, 0]);
function master() {
  const out = [];
  out.push(slab({ x: -112, y: -14, w: 40, d: 28, r: 3 }, 0, 5));
  out.push(slab({ x: -104, y: -7, w: 24, d: 14, r: 2 }, 5, 14));
  out.push(S(G.disc(0, 6, 15, M, P), { tone: "mid" }), S(G.disc(6, 40, 12, M, P), { tone: "hi" }), S(G.disc(40, 45, 7, M, P), { tone: "mid" }));
  out.push(L([14, 30].map((s) => G.arcOf(M, s, 12, P)).join(""), { tone: "faint" }));
  out.push(S(k.cylinder(-93, 0, 4, 41, 7, P, 24), { tone: "mid" }));
  out.push(S(k.cylinder(-93, 0, 10, 48, 15, P, 36, 1), { tone: "hi" }), L(k.sideArc(-93, 0, 10, 56, P, 24), { tone: "lo" }));
  out.push(S(k.cylinder(-93, 0, 6, 63, 4, P, 28), { tone: "mid" }), L(k.knurl(-93, 0, 6, 63, 67, 28, P), { tone: "lo" }));
  return out.join("");
}
const PIVOT = [-148, 0, 92];
function pedalBracket() {
  return [
    slab({ x: -164, y: -18, w: 30, d: 36, r: 3 }, 0, 5),
    slab({ x: -154, y: -13, w: 12, d: 6, r: 2 }, 5, 93),
    D([[-159, -12], [-139, -12], [-159, 12], [-139, 12]].map(([x, y]) => at([x, y, 5])), { size: 0.8 }),
  ].join("");
}
const pedalCap = () => [
  S(G.disc(-13, 8, 4, G.frameAlong(PIVOT, [0, 1, 0]), P), { tone: "mid" }),
  D([at([PIVOT[0], 8, PIVOT[2]])], { size: 1.1, tone: "hi" }),
].join("");

// צינור הבלם מהמשאבה לקליפר
const route = G.fillet([[-67, 0, 30], [-52, 0, 30], [-52, 66, 30], [-52, 66, 130], [0, 66, 130], [0, 50, 130]], 9);
const pieces = T.tubePieces(route, 2.6, P, { maxLength: 18 });
const pipeSvg = () => pieces.map((p) => T.tubeSvg(p, { tone: "mid" })).join("");

const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "A disc brake on a test bench. A pedal pushes a master cylinder; fluid travels along a pipe to a caliper, whose pistons squeeze two pads onto a spinning disc and slow it.",
  body: [
    base(), pedalBracket(), `<g data-part="pedal-back"></g>`, master(), pedalCap(),
    stand(), rearCaliper(), `<g data-part="rear">${rearPad()}</g>`,
    discBody(), bridge(),
    `<g data-part="front">${frontPad()}</g>`, `<g data-part="piston">${piston()}</g>`,
    frontHousing(), pipeSvg(),
    `<path data-part="flow" class="iso-line" data-tone="lit" data-flow="" data-free="" d="${k.pathOf(route.map(at))}" style="opacity:0"/>`,
  ],
});

const live = `
const P = ${JSON.stringify(P)}, MODEL = ${JSON.stringify(MODEL)}, Z = ${Z}, GAP = ${GAP}, PIVOT = ${JSON.stringify(PIVOT)};
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg");
const part = (n) => svg.querySelector('[data-part="' + n + '"]');
const holes = part("holes"), studs = part("studs"), front = part("front"), rear = part("rear"), piston = part("piston"), pedal = part("pedal-back"), flow = part("flow");
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const onFace = (s, r, a) => [Math.cos(a) * r, s, Z + Math.sin(a) * r];
const ringAt = (c, s, r) => pathOf(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return iso([c[0] + Math.cos(a) * r, s, c[2] + Math.sin(a) * r], P); }), true);
function solveModel(press) {
  const foot = press * MODEL.maxFoot;
  const pressure = foot * MODEL.lever / (Math.PI * (MODEL.masterMm / 2000) ** 2);
  const clamp = pressure * Math.PI * (MODEL.pistonMm / 2000) ** 2;
  return { foot, bar: pressure / 1e5, clamp, drag: 2 * MODEL.mu * clamp };
}
function drawDisc(turn) {
  let h = "";
  for (let i = 0; i < 18; i++) {
    const a = turn + i / 18 * Math.PI * 2;
    for (const [r, da] of [[39, 0], [49, 0.09]]) h += '<path class="iso-line" data-tone="lo" d="' + ringAt(onFace(0, r, a + da), 5, 2) + '"/>';
  }
  holes.innerHTML = h;
  let s = "";
  for (let i = 0; i < 5; i++) {
    const c = onFace(0, 17, turn + i / 5 * Math.PI * 2);
    s += '<path class="iso-fill" d="' + ringAt(c, 13, 3.6) + '"/><path class="iso-line" data-tone="hi" d="' + ringAt(c, 13, 3.6) + ringAt(c, 13, 1.6) + '"/>';
  }
  const m = onFace(0, 6, turn);
  studs.innerHTML = s + '<path class="iso-line" data-tone="lit" d="' + pathOf([iso([0, 16, Z], P), iso([m[0], 16, m[2]], P)]) + '"/>';
}
function drawPedal(press) {
  const angle = press * 0.2;
  const spin = (dx, dz) => [PIVOT[0] + dx * Math.cos(angle) - dz * Math.sin(angle), PIVOT[2] + dx * Math.sin(angle) + dz * Math.cos(angle)];
  const prism = (shape, y0, y1, tone) => {
    const face = (y) => shape.map(([dx, dz]) => { const [x, z] = spin(dx, dz); return iso([x, y, z], P); });
    const a = face(y0), b = face(y1);
    let h = "";
    for (const points of [a, ...shape.map((_, i) => [a[i], a[(i + 1) % a.length], b[(i + 1) % a.length], b[i]]), b]) {
      h += '<path class="iso-fill" d="' + pathOf(points, true) + '"/><path class="iso-line" data-tone="' + tone + '" d="' + pathOf(points, true) + '"/>';
    }
    return h;
  };
  const [rx, rz] = spin(0, -62);
  const rod = pathOf([iso([rx, 0, rz], P), iso([-112, 0, 30], P)]);
  pedal.innerHTML = '<path class="iso-line" data-tone="hi" style="stroke-width:5" d="' + rod + '"/>' +
    prism([[-4, 4], [4, 4], [4, -74], [-4, -74]], -4, 4, "mid") +
    prism([[-9, -68], [-2, -68], [-2, -90], [-9, -90]], -11, 11, "hi");
}
let press = 0, goal = 0, turn = 0, speed = 3.2, clock = 0, last = 0, frame = 0, visible = false, held = null;
function draw() {
  const travel = Math.min(1, press / 0.25) * GAP;
  front.setAttribute("transform", translateAlong(P, [0, -travel, 0]));
  piston.setAttribute("transform", translateAlong(P, [0, -travel, 0]));
  rear.setAttribute("transform", translateAlong(P, [0, travel, 0]));
  flow.style.opacity = press > 0.02 ? Math.min(1, press * 1.6) : 0;
  drawDisc(turn); drawPedal(press);
  const m = solveModel(press);
  const text = "רגל \u2066" + Math.round(m.foot) + " N\u2069 · לחץ \u2066" + m.bar.toFixed(1) + " bar\u2069 · \u2066" + (m.clamp / 1000).toFixed(1) + " kN\u2069 לרפידה";
  if (readout.textContent !== text) readout.textContent = text;
  stage.setAttribute("aria-valuenow", String(Math.round(press * 100)));
  stage.setAttribute("aria-valuetext", text);
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60; last = now;
  if (held === null && !still.matches) { clock += dt; goal = (clock % 6) > 3.2 ? 0.75 : 0; }
  if (held !== null) goal = held;
  press = still.matches ? goal : press + (goal - press) * (1 - Math.exp(-dt / 0.25));
  const want = still.matches ? 0 : Math.max(0.25, 3.2 * (1 - press * 1.1));
  speed += (want - speed) * (1 - Math.exp(-dt / (want < speed ? 0.5 : 1.1)));
  if (!still.matches) turn -= speed * dt;
  draw();
  frame = visible && !(still.matches && press === goal) ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
let idle = 0;
const steer = (v) => { held = Math.max(0, Math.min(1, v)); clearTimeout(idle); idle = setTimeout(() => { held = still.matches ? held : null; clock = 0; run(); }, 3500); run(); };
new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; if (visible) run(); }).observe(stage);
if (still.matches) held = 0;
stage.addEventListener("pointermove", (e) => { const b = svg.getBoundingClientRect(); steer(((e.clientX - b.left) / b.width - 0.2) / 0.6); });
stage.addEventListener("pointerdown", (e) => { const b = svg.getBoundingClientRect(); steer(((e.clientX - b.left) / b.width - 0.2) / 0.6); });
stage.addEventListener("keydown", (e) => {
  const step = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, Home: -1, End: 1 }[e.key];
  if (step === undefined) return;
  e.preventDefault(); steer((held ?? press) + step);
});
draw();
`;

const body = k.plateHtml({
  fig: "Fig 1", title: "בלם דיסק", hint: "הזיזו ימינה כדי ללחוץ על הדוושה", readout: "רגל \u20660 N\u2069 · לחץ \u20660.0 bar\u2069 · \u20660.0 kN\u2069 לרפידה",
  keys: [{ mark: "lit", label: "בוכנה וחומר החיכוך: מה שלוחץ על הדיסק" }, { mark: "raised", label: "דוושה, משאבה ראשית, צינור וקליפר" }],
  caption: "הרגל (יחס מנוף 4:1) דוחפת משאבה ראשית בקוטר 20 מ\"מ. אותו לחץ נוזל פועל על בוכנה גדולה יותר, 48 מ\"מ, בכל צד, ולכן כל רפידה לוחצת חזק בערך פי 5.8 ממוט הדוושה. החיכוך (μ 0.4) מאט את הדיסק. ללא מגבר בלם; תנועת הרפידות מוגזמת לצורך ההמחשה.",
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Brake pedal: arrow keys press and release" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">${svg}</div>`,
});
const file = theme === "light" ? "disc-brake-light.html" : "disc-brake.html";
writeFileSync(join(HERE, file), k.pageHtml({ title: "בלם דיסק", theme, body, script: kitScript() + live })
  .replace('<html lang="en">', '<html lang="he">')
  .replace("</head>", "<style>.iso-legend,.iso-plate-corner{direction:rtl}</style></head>"));
console.log("wrote", file);
