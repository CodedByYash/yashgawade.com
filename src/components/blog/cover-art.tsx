"use client";

import Image from "next/image";
import { motion, type Variants } from "motion/react";
import { ease } from "@/lib/motion";

/**
 * Cover art for a post card: a small dot-matrix drawing on a field of dots,
 * in the same pixel language as the logo and the footer wordmark. Each post
 * gets a drawing that suits its topic. The cells scale in when the card
 * scrolls into view and ripple when the card is hovered, because the card
 * passes its "show" and "hover" variants down to them.
 *
 * Give a post a real `cover` image in its front matter to use that instead.
 */

const COLS = 32;
const ROWS = 25;
const CELL = 10;

type Cell = readonly [number, number];

function line(x0: number, y0: number, x1: number, y1: number): Cell[] {
  const cells: Cell[] = [];
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i++) {
    const t = steps === 0 ? 0 : i / steps;
    cells.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t)]);
  }
  return cells;
}

function box(x0: number, y0: number, x1: number, y1: number, fill = false): Cell[] {
  if (fill) return Array.from({ length: y1 - y0 + 1 }, (_, j) => line(x0, y0 + j, x1, y0 + j)).flat();
  return [...line(x0, y0, x1, y0), ...line(x0, y1, x1, y1), ...line(x0, y0, x0, y1), ...line(x1, y0, x1, y1)];
}

function ring(cx: number, cy: number, r: number): Cell[] {
  const cells: Cell[] = [];
  const steps = Math.max(24, r * 10);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    cells.push([Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))]);
  }
  return cells;
}

function disc(cx: number, cy: number, r: number): Cell[] {
  const cells: Cell[] = [];
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 1) cells.push([cx + x, cy + y]);
  return cells;
}

const motifs = {
  /** A terminal with a prompt being typed. */
  prompt: () => [
    ...box(4, 3, 27, 21),
    ...line(4, 6, 27, 6),
    ...line(7, 10, 20, 10),
    ...line(7, 13, 24, 13),
    ...line(7, 16, 15, 16),
    ...box(17, 15, 18, 17, true),
  ],
  /** Layers stacked on layers: prompts that build on each other. */
  layers: () => [...box(4, 11, 19, 21), ...box(8, 7, 23, 17), ...box(12, 3, 27, 13)],
  /** One hub, four tools. */
  mcp: () => [
    ...box(14, 10, 17, 13, true),
    ...box(3, 3, 6, 6, true),
    ...box(25, 3, 28, 6, true),
    ...box(3, 18, 6, 21, true),
    ...box(25, 18, 28, 21, true),
    ...line(6, 6, 14, 10),
    ...line(25, 6, 17, 10),
    ...line(6, 18, 14, 13),
    ...line(25, 18, 17, 13),
  ],
  /** A loop around a core: the harness around the model. */
  loop: () => [...ring(16, 12, 10), ...ring(16, 12, 9), ...disc(16, 12, 3), ...line(16, 2, 19, 2), ...line(19, 2, 17, 0)],
  /** A magnifier over code. */
  search: () => [
    ...ring(13, 10, 7),
    ...ring(13, 10, 6),
    ...line(18, 15, 26, 22),
    ...line(19, 15, 27, 22),
    ...line(10, 10, 12, 8),
    ...line(10, 10, 12, 12),
    ...line(16, 8, 14, 10),
    ...line(16, 12, 14, 10),
  ],
  /** A wave: hello. */
  wave: () =>
    Array.from({ length: 26 }, (_, i) => {
      const x = 3 + i;
      const y = 12 + Math.round(5 * Math.sin(i / 2.6));
      return [[x, y], [x, y + 1]] as Cell[];
    }).flat(),
};

type Motif = keyof typeof motifs;

function pickMotif(slug: string): Motif {
  if (slug.includes("fundamentals")) return "prompt";
  if (slug.includes("advanced")) return "layers";
  if (slug.includes("mcp")) return "mcp";
  if (slug.includes("harness")) return "loop";
  if (slug.includes("reverse") || slug.includes("rea")) return "search";
  return "wave";
}

function cellsFor(slug: string) {
  const seen = new Set<string>();
  const out: Cell[] = [];
  for (const cell of motifs[pickMotif(slug)]()) {
    const [c, r] = cell;
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue;
    const key = `${c},${r}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cell);
  }
  return out;
}

const cell: Variants = {
  hidden: { opacity: 0, scale: 0 },
  show: (d: number) => ({ opacity: 1, scale: 1, transition: { duration: 0.5, ease, delay: 0.25 + d * 0.018 } }),
  hover: (d: number) => ({
    opacity: [1, 1, 1],
    scale: [1, 1.55, 1],
    transition: { duration: 0.7, ease, delay: d * 0.016 },
  }),
};

export function CoverArt({ slug, cover, alt }: { slug: string; cover?: string; alt: string }) {
  if (cover) {
    return <Image src={cover} alt={alt} fill sizes="(min-width: 640px) 357px, 100vw" className="object-cover" />;
  }
  const cells = cellsFor(slug);
  return (
    <>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in srgb, var(--foreground) 16%, transparent) 1px, transparent 1.7px)",
          backgroundSize: `${CELL}px ${CELL}px`,
          backgroundPosition: `${CELL / 2}px ${CELL / 2}px`,
        }}
      />
      <svg
        aria-hidden
        viewBox={`0 0 ${COLS * CELL} ${ROWS * CELL}`}
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full text-foreground"
      >
        {cells.map(([c, r]) => (
          <motion.rect
            key={`${c}-${r}`}
            x={c * CELL + 2}
            y={r * CELL + 2}
            width={CELL - 4}
            height={CELL - 4}
            rx={1}
            fill="currentColor"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            variants={cell}
            custom={c + r}
          />
        ))}
      </svg>
    </>
  );
}
