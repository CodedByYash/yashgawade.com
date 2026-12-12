"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useMemo } from "react";

/* A hand-drawn style Japanese landscape built from code: a forested hill with a
 * pagoda, shrine hall and torii, a five-arch wooden bridge, houses along the
 * bank, boats on the water, a flock of birds and drifting blossom petals.
 * Everything is SVG, so it scales cleanly and follows light and dark mode. */

const W = 1000;
const H = 440;
const WATER = 338;

type Palette = {
  paper: string;
  hill: string[]; // light to dark, one per band of the forest
  trunk: string;
  roof: string;
  wall: string;
  accent: string; // torii, shrine posts
  blossom: string;
  bridge: string;
  stone: string;
  water: string;
  waterLine: string;
  boat: string;
  bird: string;
};

const PALETTES: Record<"ink" | "color", Palette> = {
  ink: {
    paper: "light-dark(#f8f8ec, #0d0c1d)",
    hill: [
      "light-dark(#a9a0ee, #3d3891)",
      "light-dark(#8d83e6, #4a44a8)",
      "light-dark(#7468dc, #5a54bf)",
      "light-dark(#5d4fd0, #6e68d4)",
      "light-dark(#4a3bc0, #8680e6)",
    ],
    trunk: "light-dark(#4a3bc0, #8680e6)",
    roof: "light-dark(#4a3bc0, #8f89f0)",
    wall: "light-dark(#f8f8ec, #1a1936)",
    accent: "light-dark(#4a3bc0, #8f89f0)",
    blossom: "light-dark(#a9a0ee, #5a54bf)",
    bridge: "light-dark(#5d4fd0, #7a74dd)",
    stone: "light-dark(#ece9fb, #23214a)",
    water: "light-dark(#e4e1fa, #14132e)",
    waterLine: "light-dark(#7468dc, #5a54bf)",
    boat: "light-dark(#4a3bc0, #8f89f0)",
    bird: "light-dark(#4a3bc0, #b3aef8)",
  },
  color: {
    paper: "light-dark(#f6efdf, #14181f)",
    hill: [
      "light-dark(#a8cf8f, #2d5a43)",
      "light-dark(#7fb87a, #29503c)",
      "light-dark(#559e69, #234a37)",
      "light-dark(#3a8059, #1e4030)",
      "light-dark(#255f45, #19352a)",
    ],
    trunk: "light-dark(#5b3b2a, #8a5a3b)",
    roof: "light-dark(#3a3a4d, #8c93ad)",
    wall: "light-dark(#fbf3e2, #cfc7b4)",
    accent: "light-dark(#d9432b, #f0644a)",
    blossom: "light-dark(#f4a9bb, #e58aa3)",
    bridge: "light-dark(#9a6238, #b9794a)",
    stone: "light-dark(#d9d4c6, #8e8a7d)",
    water: "light-dark(#bfdbe8, #1d3a4c)",
    waterLine: "light-dark(#4f89a8, #5f9fc0)",
    boat: "light-dark(#7a4a2a, #b9794a)",
    bird: "light-dark(#2f3447, #dfe5f7)",
  },
};

const rng = (seed: number) => {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

const hillTop = (x: number) => {
  const t = (x - 500) / 390;
  return t * t >= 1 ? WATER : WATER - 4 - 222 * Math.pow(1 - t * t, 0.78);
};

function pine(x: number, y: number, h: number) {
  const w = h * 0.34;
  let d = "";
  for (let i = 0; i < 3; i++) {
    const top = y - h + i * h * 0.26;
    const ww = w * (0.6 + i * 0.28);
    d += `M${x} ${top}L${x - ww} ${top + h * 0.36}L${x + ww} ${top + h * 0.36}Z`;
  }
  return d;
}
function broadleaf(x: number, y: number, h: number) {
  const r = h * 0.3;
  const c = (cx: number, cy: number, rr: number) => `M${cx - rr} ${cy}a${rr} ${rr} 0 1 0 ${rr * 2} 0a${rr} ${rr} 0 1 0 ${-rr * 2} 0Z`;
  return c(x, y - h * 0.55, r) + c(x - r * 0.8, y - h * 0.3, r * 0.8) + c(x + r * 0.8, y - h * 0.3, r * 0.8);
}

function useForest() {
  return useMemo(() => {
    const r = rng(21);
    const bands: { d: string; blossom: string; trunks: string }[] = [];
    const rows = 26;
    for (let row = 0; row < rows; row++) {
      const y = 116 + row * 8.6;
      let d = "";
      let blossom = "";
      let trunks = "";
      for (let x = 100; x < 900; x += 10 + r() * 6) {
        if (hillTop(x) > y) continue;
        const h = 17 + row * 0.5 + r() * 8;
        const px = x + r() * 4;
        if (r() < 0.62) d += pine(px, y, h);
        else if (r() < 0.55) blossom += broadleaf(px, y, h * 0.9);
        else d += broadleaf(px, y, h * 0.9);
        if (r() < 0.25) trunks += `M${px - 0.6} ${y}h1.2v${h * 0.2}h-1.2Z`;
      }
      bands.push({ d, blossom, trunks });
    }
    return bands;
  }, []);
}

function Pagoda({ x, base, p }: { x: number; base: number; p: Palette }) {
  const tiers = 5;
  let y = base;
  let w = 40;
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < tiers; i++) {
    const bodyH = w * 0.3;
    parts.push(
      <rect key={`b${i}`} x={x - w * 0.3} y={y - bodyH} width={w * 0.6} height={bodyH} fill={p.wall} stroke={p.roof} strokeWidth={0.8} />,
      <path
        key={`r${i}`}
        d={`M${x - w / 2 - 5} ${y - bodyH + 3}Q${x - w * 0.36} ${y - bodyH} ${x - w * 0.2} ${y - bodyH - w * 0.15}H${x + w * 0.2}Q${x + w * 0.36} ${y - bodyH} ${x + w / 2 + 5} ${y - bodyH + 3}Z`}
        fill={p.roof}
      />,
    );
    y -= bodyH + w * 0.12;
    w *= 0.84;
  }
  parts.push(<path key="f" d={`M${x} ${y}V${y - 22}`} stroke={p.roof} strokeWidth={1.6} />);
  for (let i = 0; i < 5; i++) parts.push(<circle key={`c${i}`} cx={x} cy={y - 5 - i * 3.4} r={2.6 - i * 0.4} fill={p.roof} />);
  return <g>{parts}</g>;
}

function Hall({ x, y, p }: { x: number; y: number; p: Palette }) {
  return (
    <g>
      <rect x={x - 70} y={y} width={140} height={26} fill={p.stone} stroke={p.roof} strokeWidth={0.8} />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${x - 70 + i * 24} ${y}v26`} stroke={p.roof} strokeWidth={0.5} opacity={0.5} />
      ))}
      <rect x={x - 46} y={y - 26} width={92} height={26} fill={p.wall} stroke={p.roof} strokeWidth={0.8} />
      {[-34, -14, 6, 26].map((dx) => (
        <rect key={dx} x={x + dx} y={y - 20} width={8} height={20} fill={p.accent} opacity={0.85} />
      ))}
      <path d={`M${x - 72} ${y - 22}Q${x - 50} ${y - 28} ${x - 30} ${y - 52}H${x + 30}Q${x + 50} ${y - 28} ${x + 72} ${y - 22}Q${x + 40} ${y - 32} ${x} ${y - 30}Q${x - 40} ${y - 32} ${x - 72} ${y - 22}Z`} fill={p.roof} />
      <path d={`M${x - 40} ${y - 46}H${x + 40}`} stroke={p.wall} strokeWidth={1} opacity={0.5} />
    </g>
  );
}

function Torii({ x, y, p }: { x: number; y: number; p: Palette }) {
  return (
    <g fill={p.accent}>
      <rect x={x - 22} y={y - 40} width={5} height={40} />
      <rect x={x + 17} y={y - 40} width={5} height={40} />
      <rect x={x - 25} y={y - 31} width={50} height={4} />
      <path d={`M${x - 32} ${y - 42}Q${x} ${y - 36} ${x + 32} ${y - 42}L${x + 29} ${y - 48}Q${x} ${y - 42} ${x - 29} ${y - 48}Z`} />
    </g>
  );
}

function House({ x, y, w, p }: { x: number; y: number; w: number; p: Palette }) {
  return (
    <g>
      <rect x={x} y={y - 16} width={w} height={16} fill={p.wall} stroke={p.roof} strokeWidth={0.7} />
      <path d={`M${x - 5} ${y - 14}L${x + w / 2} ${y - 31}L${x + w + 5} ${y - 14}Z`} fill={p.roof} />
      <rect x={x + w * 0.35} y={y - 10} width={w * 0.3} height={10} fill={p.roof} opacity={0.7} />
    </g>
  );
}

function Bridge({ p }: { p: Palette }) {
  const spans = 5;
  const x0 = 60;
  const span = 176;
  const arches: React.ReactNode[] = [];
  for (let i = 0; i < spans; i++) {
    const a = x0 + i * span;
    const b = a + span;
    const mid = (a + b) / 2;
    arches.push(
      <path key={`u${i}`} d={`M${a} 332Q${mid} 268 ${b} 332`} fill="none" stroke={p.bridge} strokeWidth={3} />,
      <path key={`d${i}`} d={`M${a} 300Q${mid} 250 ${b} 300L${b} 306Q${mid} 262 ${a} 306Z`} fill={p.bridge} />,
    );
    for (let k = 1; k < 8; k++) {
      const t = k / 8;
      const x = a + span * t;
      const yTop = (1 - t) * (1 - t) * 300 + 2 * (1 - t) * t * 250 + t * t * 300;
      arches.push(<path key={`s${i}${k}`} d={`M${x} ${yTop + 6}V${yTop - 7}`} stroke={p.bridge} strokeWidth={1.2} />);
    }
  }
  const piers = Array.from({ length: spans + 1 }, (_, i) => x0 + i * span);
  return (
    <g>
      {piers.map((x, i) => (
        <g key={i}>
          <path d={`M${x - 14} 304L${x - 20} ${WATER + 6}H${x + 20}L${x + 14} 304Z`} fill={p.stone} stroke={p.roof} strokeWidth={0.8} />
          {[318, 330].map((yy) => (
            <path key={yy} d={`M${x - 17} ${yy}H${x + 17}`} stroke={p.roof} strokeWidth={0.5} opacity={0.6} />
          ))}
        </g>
      ))}
      {arches}
    </g>
  );
}

function Boat({ x, y, s = 1, p, delay = 0, reduce }: { x: number; y: number; s?: number; p: Palette; delay?: number; reduce: boolean }) {
  return (
    <motion.g
      animate={reduce ? undefined : { x: [0, 34, 0], y: [0, 1.6, 0] }}
      transition={{ duration: 16, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M0 0H84L74 11H10Z" fill={p.boat} />
        <rect x={26} y={-14} width={34} height={14} fill={p.wall} stroke={p.boat} strokeWidth={1} />
        <path d="M22 -14L43 -26L64 -14Z" fill={p.roof} />
        <path d="M-6 13Q42 17 90 13" stroke={p.waterLine} strokeWidth={1} fill="none" opacity={0.7} />
      </g>
    </motion.g>
  );
}

function Birds({ p, reduce }: { p: Palette; reduce: boolean }) {
  const flock = [
    [0, 0], [26, 10], [-22, 14], [52, -6], [-48, 4], [80, 12], [-72, -8], [104, 2],
  ];
  return (
    <motion.g
      initial={{ x: -160 }}
      animate={reduce ? { x: 260 } : { x: [-160, 1180] }}
      transition={reduce ? { duration: 0 } : { duration: 30, repeat: Infinity, ease: "linear" }}
    >
      {flock.map(([dx, dy], i) => (
        <motion.path
          key={i}
          d="M-8 0Q-4 -5 0 0Q4 -5 8 0"
          fill="none"
          stroke={p.bird}
          strokeWidth={1.6}
          strokeLinecap="round"
          style={{ x: dx, y: 70 + dy, transformBox: "fill-box", transformOrigin: "center" }}
          animate={reduce ? undefined : { scaleY: [1, -0.5, 1], y: [70 + dy, 64 + dy, 70 + dy] }}
          transition={{ duration: 0.9 + (i % 3) * 0.12, repeat: Infinity, ease: "easeInOut", delay: i * 0.08 }}
        />
      ))}
    </motion.g>
  );
}

function Petals({ p, reduce }: { p: Palette; reduce: boolean }) {
  const petals = useMemo(() => {
    const r = rng(3);
    return Array.from({ length: 18 }, () => ({ x: 120 + r() * 760, d: 9 + r() * 8, delay: r() * 9, size: 1.6 + r() * 1.6, sway: 14 + r() * 26 }));
  }, []);
  if (reduce) return null;
  return (
    <g>
      {petals.map((q, i) => (
        <motion.ellipse
          key={i}
          cx={q.x}
          cy={90}
          rx={q.size}
          ry={q.size * 0.6}
          fill={p.blossom}
          initial={{ y: 0, x: 0, opacity: 0 }}
          animate={{ y: [0, 250], x: [0, q.sway, -q.sway * 0.4], opacity: [0, 1, 1, 0], rotate: [0, 180] }}
          transition={{ duration: q.d, repeat: Infinity, ease: "linear", delay: q.delay }}
        />
      ))}
    </g>
  );
}

/**
 * A Japanese landscape in the style of an engraving. `palette="ink"` uses one
 * indigo ink on paper; `palette="color"` uses woodblock colours. Birds fly
 * across, boats drift, ripples slide and petals fall; reduced motion keeps
 * the picture still.
 */
export function TempleLandscape({ palette = "ink", animated = true }: { palette?: "ink" | "color"; animated?: boolean }) {
  const p = PALETTES[palette];
  const reduce = !!useReducedMotion() || !animated;
  const bands = useForest();
  const id = useId().replace(/:/g, "");
  const ripples = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 16 }, (_, i) => ({ x: r() * W, y: WATER + 10 + i * 6.2, w: 40 + r() * 110, d: 7 + r() * 8 }));
  }, []);

  const scene = (
    <g>
      {bands.map((b, i) => {
        const shade = p.hill[Math.min(p.hill.length - 1, Math.floor((i / bands.length) * p.hill.length))];
        return (
          <g key={i}>
            <path d={b.trunks} fill={p.trunk} />
            <path d={b.d} fill={shade} />
            <path d={b.blossom} fill={p.blossom} />
          </g>
        );
      })}
      <Pagoda x={500} base={124} p={p} />
      <Hall x={596} y={222} p={p} />
      <Torii x={738} y={246} p={p} />
      <House x={110} y={300} w={30} p={p} />
      <House x={150} y={304} w={26} p={p} />
      <House x={196} y={300} w={34} p={p} />
      <House x={790} y={300} w={30} p={p} />
      <House x={834} y={304} w={28} p={p} />
      <Bridge p={p} />
    </g>
  );

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Ink-style Japanese landscape with a pagoda on a wooded hill, a wooden arched bridge, boats and birds" className="block h-auto w-full" style={{ background: p.paper }}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}m`}>
          <rect x="0" y={WATER} width={W} height={H - WATER} fill={`url(#${id}f)`} />
        </mask>
      </defs>
      <motion.g initial={reduce ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1.1 }}>
        {scene}
      </motion.g>
      <rect x="0" y={WATER} width={W} height={H - WATER} fill={p.water} />
      <g mask={`url(#${id}m)`} opacity={0.6}>
        <g transform={`translate(0 ${WATER}) scale(1 -0.34) translate(0 ${-WATER})`}>{scene}</g>
      </g>
      {ripples.map((r, i) => (
        <motion.path
          key={i}
          d={`M${r.x} ${r.y}h${r.w}`}
          stroke={p.waterLine}
          strokeWidth={1}
          strokeLinecap="round"
          opacity={0.5}
          animate={reduce ? undefined : { x: [0, 26, 0] }}
          transition={{ duration: r.d, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
        />
      ))}
      <Boat x={150} y={378} p={p} reduce={reduce} />
      <Boat x={600} y={404} s={0.8} p={p} delay={4} reduce={reduce} />
      <Birds p={p} reduce={reduce} />
      <Petals p={p} reduce={reduce} />
    </svg>
  );
}
