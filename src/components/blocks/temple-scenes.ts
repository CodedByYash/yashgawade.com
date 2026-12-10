/**
 * Monochrome temple landscapes drawn as "ink" maps: white means a lit dot,
 * black means no dot. Each scene is painted with canvas shapes on a small
 * grid, then read back as one number per cell.
 */

export const W = 140;
export const H = 84;
export type SceneId = "chureito" | "nachi" | "fushimi";

type C = CanvasRenderingContext2D;
const g = (v: number, a = 1) => {
  const n = Math.round(Math.min(1, Math.max(0, v)) * 255);
  return `rgba(${n},${n},${n},${a})`;
};
const rng = (seed: number) => {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

function sky(c: C, top: number, bottom: number) {
  const gr = c.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, g(top));
  gr.addColorStop(1, g(bottom));
  c.fillStyle = gr;
  c.fillRect(0, 0, W, H);
}
function disc(c: C, x: number, y: number, r: number, v: number) {
  c.fillStyle = g(v);
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
function poly(c: C, pts: number[][], v: number) {
  c.fillStyle = g(v);
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}
function mist(c: C, y: number, h: number, a: number) {
  const gr = c.createLinearGradient(0, y - h, 0, y + h);
  gr.addColorStop(0, "rgba(255,255,255,0)");
  gr.addColorStop(0.5, `rgba(255,255,255,${a})`);
  gr.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = gr;
  c.fillRect(0, y - h, W, h * 2);
}
function pine(c: C, x: number, y: number, h: number, v: number) {
  c.fillStyle = g(v);
  for (let i = 0; i < 4; i++) {
    const w = h * 0.3 * (1 - i * 0.2);
    const top = y - h + i * h * 0.2;
    c.beginPath();
    c.moveTo(x, top);
    c.lineTo(x - w, top + h * 0.3);
    c.lineTo(x + w, top + h * 0.3);
    c.fill();
  }
  c.fillRect(x - 0.5, y - h * 0.15, 1, h * 0.15);
}
function pagoda(c: C, x: number, base: number, tiers: number, w: number, v: number) {
  let y = base;
  let tw = w;
  for (let t = 0; t < tiers; t++) {
    const bodyH = tw * 0.26;
    c.fillStyle = g(v * 0.5);
    c.fillRect(x - tw * 0.3, y - bodyH, tw * 0.6, bodyH);
    c.fillStyle = g(v);
    c.beginPath();
    c.moveTo(x - tw / 2 - 1.2, y - bodyH + 0.8);
    c.quadraticCurveTo(x - tw * 0.38, y - bodyH, x - tw * 0.2, y - bodyH - tw * 0.13);
    c.lineTo(x + tw * 0.2, y - bodyH - tw * 0.13);
    c.quadraticCurveTo(x + tw * 0.38, y - bodyH, x + tw / 2 + 1.2, y - bodyH + 0.8);
    c.closePath();
    c.fill();
    y -= bodyH + tw * 0.1;
    tw *= 0.84;
  }
  c.fillStyle = g(v);
  c.fillRect(x - 0.4, y - 5, 0.8, 5);
  for (let i = 0; i < 3; i++) disc(c, x, y - 1.5 - i * 1.4, 0.9 - i * 0.2, v);
}
function stairs(c: C, x: number, y1: number, y2: number, wTop: number, wBot: number, v: number) {
  const steps = Math.max(4, Math.round((y2 - y1) / 1.6));
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const y = y1 + (y2 - y1) * t;
    const w = wTop + (wBot - wTop) * t;
    c.fillStyle = g(v * (i % 2 ? 0.55 : 1));
    c.fillRect(x - w / 2, y, w, (y2 - y1) / steps);
  }
}
function blossoms(c: C, r: () => number, x0: number, y0: number, x1: number, y1: number, n: number, v: number) {
  for (let i = 0; i < n; i++) disc(c, x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 0.5 + r() * 1.3, v * (0.55 + r() * 0.45));
}
function branch(c: C, pts: number[][], w: number, v: number) {
  c.strokeStyle = g(v);
  c.lineWidth = w;
  c.lineCap = "round";
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}

function chureito(c: C) {
  const r = rng(7);
  sky(c, 0.03, 0.16);
  disc(c, 108, 15, 11, 0.1);
  disc(c, 108, 15, 6.5, 0.5);
  // Mount Fuji with a snow cap.
  c.fillStyle = g(0.34);
  c.beginPath();
  c.moveTo(34, 66);
  c.quadraticCurveTo(72, 60, 90, 27);
  c.lineTo(100, 27);
  c.quadraticCurveTo(122, 60, 160, 66);
  c.closePath();
  c.fill();
  poly(c, [[89.5, 28], [100.5, 28], [106, 38], [101, 35], [97, 41], [93, 35], [88, 40], [84, 36]], 0.16);
  mist(c, 58, 7, 0.16);
  // Hills and forest.
  poly(c, [[0, 62], [20, 56], [50, 60], [90, 55], [140, 60], [140, 84], [0, 84]], 0.26);
  poly(c, [[0, 70], [30, 64], [70, 69], [110, 63], [140, 68], [140, 84], [0, 84]], 0.46);
  for (let i = 0; i < 20; i++) if (Math.abs(4 + i * 7 - 40) > 12) pine(c, 4 + i * 7 + r() * 3, 76 + r() * 5, 12 + r() * 9, 0.5 + r() * 0.1);
  stairs(c, 66, 68, 84, 5, 18, 0.55);
  pagoda(c, 40, 76, 5, 28, 1);
  // Cherry branches framing the corners.
  branch(c, [[0, 6], [14, 9], [30, 4], [44, 8]], 1.4, 0.55);
  branch(c, [[140, 2], [122, 8], [108, 5]], 1.2, 0.55);
  blossoms(c, r, 0, 0, 46, 16, 70, 0.9);
  blossoms(c, r, 104, 0, 140, 14, 45, 0.9);
  blossoms(c, r, 112, 66, 140, 84, 50, 0.9);
}

function nachi(c: C) {
  const r = rng(11);
  sky(c, 0.05, 0.22);
  poly(c, [[34, 0], [104, 0], [104, 84], [34, 84]], 0.14); // far cliff
  for (let i = 0; i < 40; i++) {
    c.fillStyle = g(0.2 + r() * 0.2, 0.5);
    c.fillRect(34 + r() * 70, r() * 60, 0.8, 8 + r() * 24);
  }
  mist(c, 24, 10, 0.22);
  poly(c, [[0, 0], [38, 0], [44, 26], [38, 56], [32, 84], [0, 84]], 0.3); // left wall
  poly(c, [[96, 0], [140, 0], [140, 84], [100, 84], [102, 52], [94, 22]], 0.34); // right wall
  // Main waterfall.
  c.fillStyle = g(0.55);
  c.fillRect(76, 0, 9, 66);
  for (let i = 0; i < 18; i++) {
    c.fillStyle = g(0.8 + r() * 0.2, 0.9);
    c.fillRect(76.5 + r() * 8, r() * 50, 0.8, 6 + r() * 20);
  }
  mist(c, 66, 9, 0.34);
  poly(c, [[60, 84], [64, 58], [86, 60], [96, 84]], 0.52); // base rock
  // Cliff with the pagoda and a small fall.
  poly(c, [[18, 84], [22, 56], [30, 50], [50, 52], [60, 58], [62, 84]], 0.6);
  c.fillStyle = g(0.7);
  c.fillRect(27, 58, 3, 26);
  poly(c, [[24, 54], [34, 48], [50, 50], [58, 56], [50, 54], [30, 54]], 0.7);
  pagoda(c, 42, 50, 3, 22, 1);
  stairs(c, 26, 52, 70, 3, 6, 0.4);
  // Cherry tree at left, mist across the middle.
  branch(c, [[8, 56], [11, 46], [18, 40]], 1.6, 0.6);
  branch(c, [[11, 46], [5, 38]], 1, 0.6);
  blossoms(c, r, 0, 28, 22, 48, 60, 0.9);
  mist(c, 44, 5, 0.12);
  mist(c, 76, 6, 0.18);
}

function fushimi(c: C) {
  const r = rng(5);
  sky(c, 0.06, 0.2);
  const vx = 70;
  const vy = 36;
  disc(c, vx, vy - 2, 12, 0.18);
  disc(c, vx, vy - 2, 6, 0.5);
  // Forest on both sides and the stone path.
  poly(c, [[0, 0], [38, 0], [52, vy], [30, 84], [0, 84]], 0.2);
  poly(c, [[140, 0], [102, 0], [88, vy], [110, 84], [140, 84]], 0.2);
  for (let i = 0; i < 14; i++) {
    pine(c, 3 + r() * 30, 34 + r() * 40, 14 + r() * 10, 0.3);
    pine(c, 107 + r() * 30, 34 + r() * 40, 14 + r() * 10, 0.3);
  }
  poly(c, [[vx - 3, vy + 6], [vx + 3, vy + 6], [118, 84], [22, 84]], 0.14);
  for (let i = 0; i < 8; i++) {
    const t = Math.pow(i / 8, 1.8);
    const y = vy + 6 + (84 - vy - 6) * t;
    c.fillStyle = g(0.07);
    c.fillRect(0, y, W, 0.6);
  }
  // A tunnel of torii gates, far to near.
  for (let i = 8; i >= 0; i--) {
    const s = Math.pow(0.74, i);
    const w = 100 * s;
    const baseY = vy + 6 + 44 * s;
    const h = 74 * s;
    const top = baseY - h;
    const v = 0.95 - i * 0.045;
    c.fillStyle = g(v);
    c.fillRect(vx - w / 2, top + 4 * s, 6.5 * s, h - 4 * s);
    c.fillRect(vx + w / 2 - 6.5 * s, top + 4 * s, 6.5 * s, h - 4 * s);
    c.fillRect(vx - w / 2 - 1.5 * s, top + 17 * s, w + 3 * s, 4.5 * s);
    c.beginPath();
    c.moveTo(vx - w / 2 - 9 * s, top + 3 * s);
    c.quadraticCurveTo(vx, top + 8 * s, vx + w / 2 + 9 * s, top + 3 * s);
    c.lineTo(vx + w / 2 + 6 * s, top - 3 * s);
    c.quadraticCurveTo(vx, top + 2 * s, vx - w / 2 - 6 * s, top - 3 * s);
    c.closePath();
    c.fill();
  }
  // Lanterns and falling petals near the front.
  for (const x of [14, 126]) {
    c.fillStyle = g(0.5);
    c.fillRect(x - 0.5, 52, 1, 30);
    c.fillStyle = g(0.95);
    c.fillRect(x - 2.5, 46, 5, 7);
  }
  blossoms(c, r, 0, 0, 40, 12, 30, 0.8);
  blossoms(c, r, 100, 0, 140, 12, 30, 0.8);
}

const DRAW: Record<SceneId, (c: C) => void> = { chureito, nachi, fushimi };
const cache = new Map<SceneId, Float32Array>();

/** One ink value (0 to 1) per grid cell, row by row. Browser only. */
export function inkMap(id: SceneId): Float32Array {
  const hit = cache.get(id);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d", { willReadFrequently: true })!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, W, H);
  DRAW[id](c);
  const data = c.getImageData(0, 0, W, H).data;
  const ink = new Float32Array(W * H);
  for (let i = 0; i < ink.length; i++) ink[i] = data[i * 4] / 255;
  cache.set(id, ink);
  return ink;
}

export const TEMPLES: { id: SceneId; name: string; place: string; fact: string }[] = [
  {
    id: "chureito",
    name: "Chureito Pagoda",
    place: "Fujiyoshida, Yamanashi",
    fact: "A five-storey peace memorial finished in 1963, reached by about 400 stone steps. From the top, Mount Fuji sits right behind it.",
  },
  {
    id: "nachi",
    name: "Seiganto-ji and Nachi Falls",
    place: "Nachikatsuura, Wakayama",
    fact: "A three-storey pagoda stands beside Nachi Falls, a 133 m drop and the tallest single-drop waterfall in Japan.",
  },
  {
    id: "fushimi",
    name: "Fushimi Inari Taisha",
    place: "Kyoto",
    fact: "Thousands of vermilion torii gates line the trails up Mount Inari, each one donated by a person or a business.",
  },
];
