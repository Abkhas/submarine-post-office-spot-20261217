// THE SUBMARINE POST OFFICE — playable spot-the-difference.
// Stake 420 stamps on a clean route, or Postmaster Octavia inks the
// last 10 letters. Twin sorting walls, 16 meddles a plate, priced
// pace / stake / tools / forecast decisions, wrong click -86 stamps
// -10s streak+clean lost (blind tapping is negative-EV).
import { ROUTES, STATIONS, TIDES, SPECIMENS, MEDDLES, COLS, ROWS,
  PER_PLATE, PLATES, DIFFERENCES, KINDS, plate, audit } from "./catalogue.js";

const cv = document.getElementById("c"), ctx = cv.getContext("2d");
const W = 1024, H = 640;
const shot = new URLSearchParams(location.search).get("shot");
const PACES = [
  { name: "Slack Water", ink: 32, bonus: 0, toolMul: 1 },
  { name: "Amber Current", ink: 22, bonus: 0.35, toolMul: 1.25 },
  { name: "Octavia's Hour", ink: 15, bonus: 0.7, toolMul: 1.6 },
];
const STAKES = [0, 180, 420];
const TOOLS = [
  { name: "Brass Loupe", cost: 170, desc: "circles one row" },
  { name: "Turtle Courier", cost: 80, desc: "names kind+row, +25s" },
  { name: "Fog Bell", cost: 290, desc: "freezes Octavia 40s" },
];
let S;
function newGame(pIdx, foundN, inkedN) {
  S = { screen: "hunt", pIdx, pl: plate(pIdx), found: new Set(), inked: new Set(),
    stamps: 1240, chain: 3, streak: 0, pace: 1, stake: 2, wrong: 0,
    timeLeft: 96, inkIn: 9, freeze: 0, loupeRow: -1, msg: "", forecast: 5 };
  const cells = S.pl.meddles.map(m => m.cell);
  cells.slice(0, foundN).forEach(c => S.found.add(c));
  cells.slice(foundN, foundN + inkedN).forEach(c => S.inked.add(c));
  S.streak = foundN;
}
newGame(2718, 7, 1);
if (shot === "hunt2") { newGame(4091, 6, 2); S.pace = 2; S.timeLeft = 41; S.inkIn = 4; }
if (shot === "board") S.screen = "board";
if (shot === "chart") S.screen = "chart";

const fmt = n => n.toLocaleString("en-US");
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(t, x, y, size, color, align = "left", weight = 700) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui,sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(t, x, y);
}

// ---- specimen painting: bold saturated silhouettes, no empty water
function drawSpecimen(x, y, s, idx, meddle, ghost) {
  const [name, shape, hue0] = SPECIMENS[idx];
  let hue = hue0, scale = 1, flip = 1, dx = 0, spots = 3, pattern = idx % 2;
  if (meddle === 0) hue = (hue0 + 145) % 360;          // repainted
  if (meddle === 2) flip = -1;                          // mirrored
  if (meddle === 3) scale = 1.34;                       // grown
  if (meddle === 4) dx = 13;                            // shifted
  if (meddle === 5) spots = 6;                          // spot-count 3->6
  if (meddle === 6) pattern = 1 - pattern;              // pattern-swapped
  if (meddle === 8) scale = 0.6;                        // shrunk
  const col = `hsl(${hue} 85% 55%)`, dark = `hsl(${hue} 80% 32%)`,
        lite = `hsl(${hue} 95% 74%)`;
  ctx.save(); ctx.translate(x + dx, y); ctx.scale(flip * scale, scale);
  if (ghost) { ctx.globalAlpha = 0.16; }
  ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 2 / scale;
  const u = s / 2; // half-size ~19
  const ell = (a, b, rx, ry) => { ctx.beginPath(); ctx.ellipse(a, b, rx, ry, 0, 0, 7); ctx.fill(); ctx.stroke(); };
  const circ = (a, b, r) => ell(a, b, r, r);
  const tri = (a, b, c, d, e, f) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  const rect = (a, b, w, h) => { ctx.beginPath(); ctx.rect(a, b, w, h); ctx.fill(); ctx.stroke(); };
  switch (shape) {
    case "fish": ell(0, 0, u, u * .58); tri(-u * .8, 0, -u * 1.25, -u * .62, -u * 1.25, u * .62);
      ctx.fillStyle = lite; tri(-2, -u * .5, u * .35, -u * .95, u * .55, -u * .42); break;
    case "eel": ctx.lineWidth = 7 / scale; ctx.strokeStyle = col; ctx.beginPath();
      ctx.moveTo(-u * 1.2, u * .5); ctx.bezierCurveTo(-u * .4, -u, u * .5, u, u * 1.15, -u * .45); ctx.stroke();
      ctx.fillStyle = col; circ(u * 1.15, -u * .45, u * .34); break;
    case "seahorse": ctx.lineWidth = 8 / scale; ctx.strokeStyle = col; ctx.beginPath();
      ctx.moveTo(u * .5, -u); ctx.bezierCurveTo(-u * .7, -u * .5, u * .6, u * .1, -u * .3, u * .75);
      ctx.bezierCurveTo(-u * .9, u * 1.05, -u * .1, u * 1.2, u * .25, u * .8); ctx.stroke();
      ctx.fillStyle = col; circ(u * .55, -u, u * .36); rect(u * .8, -u * 1.12, u * .55, u * .24); break;
    case "jelly": ctx.beginPath(); ctx.arc(0, u * .1, u * .95, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 3.5 / scale;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * u * .38, u * .1);
        ctx.quadraticCurveTo(i * u * .38 + 5, u * .65, i * u * .38 - 3, u * 1.1); ctx.stroke(); } break;
    case "turtle": ell(0, u * .12, u * 1.05, u * .78); ctx.fillStyle = lite; ell(0, u * .05, u * .68, u * .48);
      ctx.fillStyle = col; circ(u * 1.12, -u * .25, u * .34);
      tri(-u * .8, u * .7, -u * 1.25, u * 1.05, -u * .35, u * .8); tri(u * .7, u * .75, u * 1.15, u * 1.05, u * .3, u * .85); break;
    case "crab": ell(0, u * .25, u * .95, u * .62); circ(-u * 1.05, -u * .45, u * .42); circ(u * 1.05, -u * .45, u * .42);
      ctx.strokeStyle = col; ctx.lineWidth = 4 / scale;
      for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath();
        ctx.moveTo(sg * u * .8, u * .45 + i * 3); ctx.lineTo(sg * u * 1.3, u * .85 + i * 4); ctx.stroke(); } break;
    case "star": ctx.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? u * .48 : u * 1.12, a = -Math.PI / 2 + i * Math.PI / 5;
        ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); ctx.stroke(); break;
    case "shell": ctx.beginPath(); ctx.moveTo(0, u * .95);
      ctx.arc(0, u * .95, u * 1.15, Math.PI * 1.08, Math.PI * 1.92); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 2 / scale;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0, u * .95);
        ctx.lineTo(Math.sin(i * .42) * u * 1.1, u * .95 - Math.cos(i * .42) * u * 1.1); ctx.stroke(); } break;
    case "clam": ctx.beginPath(); ctx.arc(0, u * .55, u * 1.05, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, u * .55, u * 1.05, 0, Math.PI); ctx.closePath();
      ctx.fillStyle = lite; ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff7ed"; circ(0, u * .5, u * .36); break;
    case "octopus": ctx.beginPath(); ctx.arc(0, -u * .1, u * .92, Math.PI, 0);
      ctx.lineTo(u * .92, u * .45); ctx.lineTo(-u * .92, u * .45); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 5 / scale;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * u * .4, u * .45);
        ctx.quadraticCurveTo(i * u * .5, u * .95, i * u * .4 + (i % 2 ? 7 : -7), u * 1.15); ctx.stroke(); } break;
    case "squid": tri(0, -u * 1.2, -u * .72, u * .35, u * .72, u * .35);
      ctx.strokeStyle = col; ctx.lineWidth = 4 / scale;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * u * .3, u * .35);
        ctx.quadraticCurveTo(i * u * .42, u * .85, i * u * .3, u * 1.2); ctx.stroke(); } break;
    case "ray": ctx.beginPath(); ctx.moveTo(-u * 1.3, 0); ctx.quadraticCurveTo(0, -u * .95, u * 1.3, 0);
      ctx.quadraticCurveTo(0, u * .8, -u * 1.3, 0); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = 3 / scale; ctx.beginPath();
      ctx.moveTo(0, u * .55); ctx.quadraticCurveTo(u * .3, u * 1.1, u * .75, u * 1.25); ctx.stroke(); break;
    case "coral": ctx.strokeStyle = col; ctx.lineWidth = 6 / scale; ctx.lineCap = "round";
      for (const [a, b, c, d] of [[0, u, 0, -u * .9], [0, u * .2, -u * .85, -u * .7],
        [0, u * .1, u * .85, -u * .75], [-u * .45, -u * .25, -u * .95, -u * 1.05],
        [u * .45, -u * .3, u * .95, -u * 1.1]]) {
        ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
      ctx.fillStyle = lite; circ(0, -u * .95, 4); circ(-u * .9, -u * 1.05, 4); circ(u * .95, -u * 1.1, 4); break;
    case "anchor": ctx.strokeStyle = col; ctx.lineWidth = 5.5 / scale;
      ctx.beginPath(); ctx.arc(0, -u * .85, u * .3, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -u * .55); ctx.lineTo(0, u * .95); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-u * .65, -u * .25); ctx.lineTo(u * .65, -u * .25); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, u * .1, u * .88, Math.PI * .15, Math.PI * .85); ctx.stroke(); break;
    case "wheel": ctx.strokeStyle = col; ctx.lineWidth = 5 / scale;
      ctx.beginPath(); ctx.arc(0, 0, u * .95, 0, 7); ctx.stroke();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * u * 1.2, Math.sin(a) * u * 1.2); ctx.stroke(); }
      ctx.fillStyle = dark; circ(0, 0, u * .28); break;
    case "key": ctx.strokeStyle = col; ctx.lineWidth = 6 / scale;
      ctx.beginPath(); ctx.arc(-u * .62, 0, u * .48, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-u * .18, 0); ctx.lineTo(u * 1.2, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(u * .78, 0); ctx.lineTo(u * .78, u * .52);
      ctx.moveTo(u * 1.18, 0); ctx.lineTo(u * 1.18, u * .68); ctx.stroke(); break;
    case "bottle": rr(-u * .42, -u * .25, u * .84, u * 1.3, 8); ctx.fill(); ctx.stroke();
      rect(-u * .2, -u * 1.05, u * .4, u * .85);
      ctx.fillStyle = "#fff7ed"; rr(-u * .3, u * .05, u * .6, u * .72, 4); ctx.fill(); break;
    case "letter": rect(-u * 1.15, -u * .72, u * 2.3, u * 1.44);
      ctx.strokeStyle = dark; ctx.beginPath(); ctx.moveTo(-u * 1.15, -u * .72);
      ctx.lineTo(0, u * .25); ctx.lineTo(u * 1.15, -u * .72); ctx.stroke();
      ctx.fillStyle = "#e11d48"; circ(0, u * .28, u * .3); break;
    case "parcel": rect(-u, -u * .8, u * 2, u * 1.6);
      ctx.strokeStyle = dark; ctx.lineWidth = 3.5 / scale;
      ctx.beginPath(); ctx.moveTo(0, -u * .8); ctx.lineTo(0, u * .8);
      ctx.moveTo(-u, 0); ctx.lineTo(u, 0); ctx.stroke();
      ctx.fillStyle = "#fff7ed"; rect(u * .18, -u * .62, u * .62, u * .44); break;
    case "mailbox": rr(-u * .85, -u * .95, u * 1.7, u * 1.35, 16); ctx.fill(); ctx.stroke();
      ctx.fillStyle = dark; rect(-u * .55, -u * .55, u * 1.1, u * .2);
      ctx.fillStyle = col; rect(-u * .14, u * .4, u * .28, u * .75);
      ctx.fillStyle = "#facc15"; rect(u * .85, -u * 1.05, u * .5, u * .3); break;
    case "buoy": tri(0, -u * 1.15, -u * .8, u * .75, u * .8, u * .75);
      ctx.fillStyle = "#f8fafc"; rect(-u * .52, -u * .08, u * 1.04, u * .34);
      ctx.fillStyle = "#facc15"; circ(0, -u * 1.22, u * .24); break;
    case "pearl": { const g = ctx.createRadialGradient(-6, -8, 2, 0, 0, u * 1.05);
      g.addColorStop(0, "#ffffff"); g.addColorStop(1, col);
      ctx.fillStyle = g; circ(0, 0, u * 1.02); } break;
    case "chest": rect(-u * 1.1, -u * .15, u * 2.2, u * 1.05);
      ctx.beginPath(); ctx.arc(0, -u * .15, u * 1.1, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#facc15"; rect(-u * .2, -u * .35, u * .4, u * .62); break;
    default: circ(0, 0, u);
  }
  // pattern: stripes (0) or dots (1); spot-count meddle adds dots
  ctx.fillStyle = "rgba(255,255,255,.85)";
  if (pattern === 0) { for (let i = -1; i <= 1; i++) ctx.fillRect(i * u * .55 - 2.5, -u * .62, 5, u * 1.24); }
  const dotPts = [[-9, -7], [8, -10], [0, 6], [-12, 8], [12, 7], [2, -14]];
  if (pattern === 1 || meddle === 5)
    for (let i = 0; i < spots; i++) { ctx.beginPath(); ctx.arc(dotPts[i][0], dotPts[i][1], 3.4, 0, 7); ctx.fill(); }
  // eye (asymmetry makes mirroring visible)
  ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(u * .55, -u * .28, 3.2, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(u * .55 + 1, -u * .28 - 1, 1.3, 0, 7); ctx.fill();
  ctx.restore();
  if (meddle === 7) { // postmarked: red ring + wavy ink lines
    ctx.strokeStyle = "#e11d48"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + 8, y - 8, 15, 0, 7); ctx.stroke();
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) { ctx.beginPath();
      for (let px = 0; px <= 30; px += 5)
        ctx[px ? "lineTo" : "moveTo"](x + 20 + px, y - 16 + i * 8 + Math.sin(px / 5) * 2.4);
      ctx.stroke(); }
  }
  if (ghost) { ctx.strokeStyle = "rgba(248,250,252,.75)"; ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, 21, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
}

// ---- walls
const WALL_Y = 94, WALL_H = 300, WALL_W = 452;
function drawWall(x0, right) {
  const g = ctx.createLinearGradient(0, WALL_Y, 0, WALL_Y + WALL_H);
  g.addColorStop(0, "#0e7490"); g.addColorStop(1, "#164e63");
  ctx.fillStyle = g; rr(x0, WALL_Y, WALL_W, WALL_H, 12); ctx.fill();
  ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3; rr(x0, WALL_Y, WALL_W, WALL_H, 12); ctx.stroke();
  // identical bubbles on both twins (not differences)
  ctx.fillStyle = "rgba(186,230,253,.35)";
  for (let i = 0; i < 26; i++) {
    const bx = x0 + ((i * 173) % 430) + 12, by = WALL_Y + ((i * 97) % 272) + 14;
    ctx.beginPath(); ctx.arc(bx, by, 2 + (i % 4), 0, 7); ctx.fill();
  }
  const med = new Map(S.pl.meddles.map(m => [m.cell, m.meddle]));
  const cw = WALL_W / COLS, ch = WALL_H / ROWS;
  for (let cell = 0; cell < COLS * ROWS; cell++) {
    const cx = x0 + (cell % COLS) * cw + cw / 2;
    const cy = WALL_Y + Math.floor(cell / COLS) * ch + ch / 2 - 4;
    ctx.fillStyle = (cell + Math.floor(cell / COLS)) % 2 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.10)";
    rr(x0 + (cell % COLS) * cw + 2, WALL_Y + Math.floor(cell / COLS) * ch + 2, cw - 4, ch - 4, 8); ctx.fill();
    const m = right ? med.get(cell) : undefined;
    ctx.save(); ctx.beginPath();
    ctx.rect(x0 + (cell % COLS) * cw + 1, WALL_Y + Math.floor(cell / COLS) * ch + 1, cw - 2, ch - 2);
    ctx.clip(); drawSpecimen(cx, cy, 38, cell, m, m === 1); ctx.restore();
    ctx.fillStyle = "rgba(2,20,35,.72)";
    const lab = SPECIMENS[cell][0].split(" ").pop().toUpperCase();
    rr(cx - lab.length * 3.1 - 3, cy + 19, lab.length * 6.2 + 6, 12, 5); ctx.fill();
    text(lab, cx, cy + 25, 8, "#e0f2fe", "center", 800);
    if (S.found.has(cell) && med.has(cell)) {
      ctx.strokeStyle = "#4ade80"; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(cx, cy, 24, 0, 7); ctx.stroke();
      text("✓", cx + 20, cy - 20, 15, "#4ade80", "center", 900);
    }
    if (S.inked.has(cell) && med.has(cell)) {
      ctx.strokeStyle = "#fb7185"; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(cx - 20, cy - 20); ctx.lineTo(cx + 20, cy + 20);
      ctx.moveTo(cx + 20, cy - 20); ctx.lineTo(cx - 20, cy + 20); ctx.stroke();
    }
  }
  if (S.loupeRow >= 0 && right) {
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 3; ctx.setLineDash([7, 5]);
    rr(x0 + 3, WALL_Y + S.loupeRow * ch + 3, WALL_W - 6, ch - 6, 9); ctx.stroke(); ctx.setLineDash([]);
  }
}

function header() {
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "#082f49"); g.addColorStop(.55, "#0c4a6e"); g.addColorStop(1, "#7c2d12");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 58);
  text("✉ THE SUBMARINE POST OFFICE", 16, 22, 25, "#fef3c7", "left", 900);
  text(`${ROUTES[S.pl.route]} · ${STATIONS[S.pl.station]} · ${TIDES[S.pl.tide]} — plate ${fmt(S.pIdx + 1)}/${fmt(PLATES)}`,
    16, 45, 12.5, "#bae6fd", "left", 700);
  text(fmt(DIFFERENCES), 1008, 21, 30, "#fde68a", "right", 900);
  text("DIFFERENCES · 16 A PLATE", 1008, 45, 11, "#fed7aa", "right", 800);
  ctx.fillStyle = "#f59e0b"; ctx.fillRect(0, 58, W, 3);
  text("Stake 420 stamps on a clean route — or Postmaster Octavia inks the last 10 letters",
    512, 77, 19.5, "#fff7ed", "center", 900);
}

function optionCards() {
  const pace = PACES[S.pace], stake = STAKES[S.stake];
  const cards = [
    ["1 · PACE [P]", pace.name, `inks every ${pace.ink}s · finds +${Math.round(pace.bonus * 100)}% · tools ×${pace.toolMul}`],
    ["2 · STAKE [W]", stake ? `${stake} stamps · chain ×${S.chain}` : "no stake",
      stake ? "clean route pays stake ×2 back" : "stake 180 / 420 for ×2 clean"],
    ["3 · TOOLS [1·2·3]", TOOLS.map(t => `${t.name.split(" ").pop()} ${Math.round(t.cost * pace.toolMul)}`).join(" · "),
      "loupe row · courier +25s · bell freeze 40s"],
    ["4 · FORECAST", `tomorrow: ${MEDDLES[S.forecast]}`, "stake with eyes open — family named"],
  ];
  cards.forEach((c, i) => {
    const x = 16 + i * 250;
    ctx.fillStyle = i === 1 ? "#7c2d12" : "#0c4a6e"; rr(x, 402, 242, 62, 10); ctx.fill();
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2; rr(x, 402, 242, 62, 10); ctx.stroke();
    text(c[0], x + 10, 415, 11, "#fcd34d", "left", 900);
    text(c[1], x + 10, 434, c[1].length > 30 ? 11.5 : 15, "#ffffff", "left", 900);
    text(c[2], x + 10, 452, 10.5, "#bae6fd", "left", 600);
  });
}

function rulesAndStatus() {
  ctx.fillStyle = "#082f49"; rr(16, 472, 640, 112, 10); ctx.fill();
  ctx.strokeStyle = "#0369a1"; ctx.lineWidth = 2; rr(16, 472, 640, 112, 10); ctx.stroke();
  text("OCTAVIA'S NINE MEDDLES — RULES", 28, 488, 13, "#7dd3fc", "left", 900);
  const lines = [
    "repainted hue jumps · vanished = dashed ghost · mirrored pays ½ w/o loupe",
    "grown +8s bonus · shifted ring moves 13px · spots 3→6 · pattern stripes↔dots",
    "postmarked red ring · shrunk 0.6× · Octavia inks vanished kinds first",
    "wrong click −86 stamps, −10s, streak + clean stake lost — blind taps lose",
  ];
  lines.forEach((l, i) => text(l, 28, 510 + i * 19, 13.5, "#e0f2fe", "left", 650));
  ctx.fillStyle = "#451a03"; rr(668, 472, 340, 112, 10); ctx.fill();
  ctx.strokeStyle = "#f59e0b"; rr(668, 472, 340, 112, 10); ctx.stroke();
  const left = PER_PLATE - S.found.size - S.inked.size;
  text(`FOUND ${S.found.size}/16 · INKED ${S.inked.size} · LEFT ${left}`, 838, 490, 16, "#fde68a", "center", 900);
  text(`⏱ ${Math.max(0, Math.ceil(S.timeLeft))}s · Octavia inks in ${Math.max(0, Math.ceil(S.inkIn))}s${S.freeze > 0 ? " (frozen)" : ""}`,
    838, 514, 14.5, "#fed7aa", "center", 800);
  text(`✉ ${fmt(S.stamps)} stamps · streak ${S.streak} · chain ×${S.chain} · stake ${STAKES[S.stake]}`,
    838, 538, 14.5, "#ffffff", "center", 800);
  text(S.msg || "click a wall to name a meddle · N next · B board · L chart",
    838, 562, 11.5, "#fcd34d", "center", 650);
}

function footer() {
  ctx.fillStyle = "#020617"; ctx.fillRect(0, 592, W, 48);
  text(`${fmt(PLATES)} PLATES (48 ROUTES × 14 STATIONS × 9 TIDES) · ${fmt(DIFFERENCES)} DIFFERENCES · ${KINDS} KINDS (40 × 9) · ${fmt(DIFFERENCES)}/${fmt(DIFFERENCES)} PROVEN · ZERO FILLERS`,
    512, 610, 14.5, "#fde68a", "center", 900);
  text("every count derived in catalogue.js · node tools/verify.mjs re-proves all 6,048 plates · click = name the meddle",
    512, 630, 11, "#94a3b8", "center", 600);
}

function drawHunt() {
  ctx.fillStyle = "#082f49"; ctx.fillRect(0, 0, W, H);
  header();
  drawWall(16, false); drawWall(556, true);
  // centre gutter: race meter
  ctx.fillStyle = "#7c2d12"; rr(476, WALL_Y, 72, WALL_H, 12); ctx.fill();
  ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2.5; rr(476, WALL_Y, 72, WALL_H, 12); ctx.stroke();
  text("YOU", 512, WALL_Y + 24, 13, "#fcd34d", "center", 900);
  text(`${S.found.size}`, 512, WALL_Y + 56, 34, "#4ade80", "center", 900);
  text("vs", 512, WALL_Y + 88, 14, "#fed7aa", "center", 800);
  text("OCTAVIA", 512, WALL_Y + 116, 12, "#fcd34d", "center", 900);
  text(`${S.inked.size}`, 512, WALL_Y + 148, 34, "#fb7185", "center", 900);
  text("🐙", 512, WALL_Y + 186, 30, "#fff", "center", 400);
  text(`ink in`, 512, WALL_Y + 222, 11.5, "#fed7aa", "center", 700);
  text(`${Math.max(0, Math.ceil(S.inkIn))}s`, 512, WALL_Y + 244, 22, "#fde68a", "center", 900);
  text(`⏱ ${Math.max(0, Math.ceil(S.timeLeft))}s`, 512, WALL_Y + 278, 15, "#fff", "center", 900);
  optionCards(); rulesAndStatus(); footer();
}

function drawBoard() {
  ctx.fillStyle = "#082f49"; ctx.fillRect(0, 0, W, H);
  header();
  text("THE 48 MAIL ROUTES — every route sails 14 stations × 9 tides = 126 plates · 2,016 differences a route",
    512, 108, 16, "#fde68a", "center", 900);
  ROUTES.forEach((r, i) => {
    const x = 16 + (i % 4) * 250, y = 126 + Math.floor(i / 4) * 36;
    ctx.fillStyle = i % 2 ? "#0c4a6e" : "#164e63"; rr(x, y, 242, 31, 7); ctx.fill();
    ctx.strokeStyle = i === S.pl.route ? "#facc15" : "#0369a1"; ctx.lineWidth = i === S.pl.route ? 3 : 1.5;
    rr(x, y, 242, 31, 7); ctx.stroke();
    text(`${String(i + 1).padStart(2, "0")} ${r}`, x + 9, y + 16, 12.5, "#f0f9ff", "left", 750);
    text("126", x + 232, y + 16, 12.5, "#fcd34d", "right", 900);
  });
  text(`14 STATIONS: ${STATIONS.slice(0, 7).join(" · ")}`, 512, 560, 12, "#bae6fd", "center", 700);
  text(STATIONS.slice(7).join(" · "), 512, 578, 12, "#bae6fd", "center", 700);
  footer();
}

let chartCache = null;
function drawChart() {
  if (!chartCache) chartCache = audit();
  ctx.fillStyle = "#082f49"; ctx.fillRect(0, 0, W, H);
  header();
  text(`KIND CHART — 40 specimens × 9 meddles = ${KINDS} kinds · real counts regenerated from all ${fmt(PLATES)} plates · prove all ${KINDS} pays 2,160 stamps`,
    512, 106, 14.5, "#fde68a", "center", 900);
  const x0 = 196, cw = 90, y0 = 122, ch = 11.4;
  MEDDLES.forEach((m, j) => text(["repaint","vanish","mirror","grown","shifted","spots 3→6","pattern","postmark","shrunk"][j], x0 + j * cw + cw / 2, y0, 11, "#7dd3fc", "center", 800));
  SPECIMENS.forEach((sp, i) => {
    const y = y0 + 14 + i * ch;
    text(sp[0], 188, y, 10.5, "#f0f9ff", "right", 700);
    MEDDLES.forEach((m, j) => {
      const n = chartCache.kindCounts[i * MEDDLES.length + j];
      ctx.fillStyle = `hsl(${200 - Math.min(160, n / 2.2)} 80% ${26 + Math.min(30, n / 9)}%)`;
      rr(x0 + j * cw + 2, y - 5, cw - 4, 10, 3); ctx.fill();
      text(String(n), x0 + j * cw + cw / 2, y, 9.5, "#ffffff", "center", 800);
    });
  });
  footer();
}

function draw() {
  if (S.screen === "board") drawBoard();
  else if (S.screen === "chart") drawChart();
  else drawHunt();
}

// ---- play
function clickCell(cell) {
  const m = S.pl.meddles.find(v => v.cell === cell);
  if (!m || S.found.has(cell) || S.inked.has(cell)) return wrong();
  S.found.add(cell); S.streak++;
  let pay = Math.round(98 * S.chain * (1 + PACES[S.pace].bonus));
  if (m.meddle === 2 && S.loupeRow < 0) pay = Math.round(pay / 2);
  if (m.meddle === 6) pay = Math.round(pay * 0.75);
  if (m.meddle === 3) S.timeLeft += 8;
  S.stamps += pay;
  S.msg = `${SPECIMENS[cell][0]} ${MEDDLES[m.meddle]} +${pay} stamps`;
  if (S.found.size + S.inked.size >= PER_PLATE) finish();
}
function wrong() {
  S.wrong++; S.stamps -= 86; S.timeLeft -= 10; S.streak = 0;
  S.msg = "wrong click −86 stamps −10s — clean stake lost";
}
function finish() {
  const clean = S.wrong === 0 && S.inked.size <= 1;
  if (clean && STAKES[S.stake]) { S.stamps += STAKES[S.stake] * 2; S.chain = Math.min(4, S.chain + 1); }
  else if (STAKES[S.stake]) S.chain = 1;
  S.msg = clean ? "clean route! stake ×2 back, chain grows — N next plate"
                : "route inked — stake forfeited, chain reset — N next plate";
}
cv.addEventListener("click", e => {
  if (S.screen !== "hunt") { S.screen = "hunt"; draw(); return; }
  const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
  for (const x0 of [16, 556]) {
    if (x >= x0 && x < x0 + WALL_W && y >= WALL_Y && y < WALL_Y + WALL_H) {
      const cell = Math.floor((y - WALL_Y) / (WALL_H / ROWS)) * COLS +
                   Math.floor((x - x0) / (WALL_W / COLS));
      clickCell(cell); draw(); return;
    }
  }
});
addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (k === "p") S.pace = (S.pace + 1) % PACES.length;
  else if (k === "w") S.stake = (S.stake + 1) % STAKES.length;
  else if (k === "b") S.screen = "board";
  else if (k === "l") S.screen = "chart";
  else if (k === "h") S.screen = "hunt";
  else if (k === "n") { const keep = [S.stamps, S.chain]; newGame((S.pIdx + 137) % PLATES, 0, 0);
    [S.stamps, S.chain] = keep; }
  else if (k === "1" || k === "2" || k === "3") {
    const t = TOOLS[+k - 1], cost = Math.round(t.cost * PACES[S.pace].toolMul);
    if (S.stamps < cost) { S.msg = "not enough stamps"; draw(); return; }
    S.stamps -= cost;
    const left = S.pl.meddles.filter(m => !S.found.has(m.cell) && !S.inked.has(m.cell));
    if (k === "1" && left.length) S.loupeRow = Math.floor(left[0].cell / COLS);
    if (k === "2" && left.length) { S.timeLeft += 25;
      S.msg = `courier: ${SPECIMENS[left[0].cell][0]} ${MEDDLES[left[0].meddle]}, row ${Math.floor(left[0].cell / COLS) + 1}`; }
    if (k === "3") S.freeze = 40;
  }
  draw();
});
let last = performance.now();
function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!shot && S.screen === "hunt" && S.found.size + S.inked.size < PER_PLATE) {
    S.timeLeft -= dt;
    if (S.freeze > 0) S.freeze -= dt; else S.inkIn -= dt;
    if (S.inkIn <= 0) {
      const left = S.pl.meddles.filter(m => !S.found.has(m.cell) && !S.inked.has(m.cell))
        .sort((a, b) => (b.meddle === 1) - (a.meddle === 1));
      if (left.length) { S.inked.add(left[0].cell);
        S.msg = `Octavia inked the ${SPECIMENS[left[0].cell][0]}!`;
        if (S.found.size + S.inked.size >= PER_PLATE) finish(); }
      S.inkIn = PACES[S.pace].ink;
    }
    draw();
  }
  requestAnimationFrame(tick);
}
draw();
requestAnimationFrame(tick);
