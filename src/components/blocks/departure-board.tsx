"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/** 5×7 dot-matrix glyphs, one string of 35 cells per character ("#" is a lit dot). */
const GLYPHS: Record<string, string> = {};

function g(...rows: string[]) {
  return rows.map((r) => r.padEnd(5, " ")).join("");
}
Object.assign(GLYPHS, {
  "0": g(" ### ", "#   #", "#  ##", "# # #", "##  #", "#   #", " ### "),
  "1": g("  #  ", " ##  ", "  #  ", "  #  ", "  #  ", "  #  ", " ### "),
  "2": g(" ### ", "#   #", "    #", "   # ", "  #  ", " #   ", "#####"),
  "3": g("#####", "   # ", "  #  ", "   # ", "    #", "#   #", " ### "),
  "4": g("   # ", "  ## ", " # # ", "#  # ", "#####", "   # ", "   # "),
  "5": g("#####", "#    ", "#### ", "    #", "    #", "#   #", " ### "),
  "6": g("  ## ", " #   ", "#    ", "#### ", "#   #", "#   #", " ### "),
  "7": g("#####", "    #", "   # ", "  #  ", " #   ", " #   ", " #   "),
  "8": g(" ### ", "#   #", "#   #", " ### ", "#   #", "#   #", " ### "),
  "9": g(" ### ", "#   #", "#   #", " ####", "    #", "   # ", " ##  "),
  A: g(" ### ", "#   #", "#   #", "#####", "#   #", "#   #", "#   #"),
  B: g("#### ", "#   #", "#   #", "#### ", "#   #", "#   #", "#### "),
  C: g(" ### ", "#   #", "#    ", "#    ", "#    ", "#   #", " ### "),
  D: g("#### ", "#   #", "#   #", "#   #", "#   #", "#   #", "#### "),
  E: g("#####", "#    ", "#    ", "#### ", "#    ", "#    ", "#####"),
  F: g("#####", "#    ", "#    ", "#### ", "#    ", "#    ", "#    "),
  G: g(" ### ", "#   #", "#    ", "# ###", "#   #", "#   #", " ####"),
  H: g("#   #", "#   #", "#   #", "#####", "#   #", "#   #", "#   #"),
  I: g(" ### ", "  #  ", "  #  ", "  #  ", "  #  ", "  #  ", " ### "),
  J: g("  ###", "   # ", "   # ", "   # ", "   # ", "#  # ", " ##  "),
  K: g("#   #", "#  # ", "# #  ", "##   ", "# #  ", "#  # ", "#   #"),
  L: g("#    ", "#    ", "#    ", "#    ", "#    ", "#    ", "#####"),
  M: g("#   #", "## ##", "# # #", "# # #", "#   #", "#   #", "#   #"),
  N: g("#   #", "##  #", "# # #", "#  ##", "#   #", "#   #", "#   #"),
  O: g(" ### ", "#   #", "#   #", "#   #", "#   #", "#   #", " ### "),
  P: g("#### ", "#   #", "#   #", "#### ", "#    ", "#    ", "#    "),
  Q: g(" ### ", "#   #", "#   #", "#   #", "# # #", "#  # ", " ## #"),
  R: g("#### ", "#   #", "#   #", "#### ", "# #  ", "#  # ", "#   #"),
  S: g(" ####", "#    ", "#    ", " ### ", "    #", "    #", "#### "),
  T: g("#####", "  #  ", "  #  ", "  #  ", "  #  ", "  #  ", "  #  "),
  U: g("#   #", "#   #", "#   #", "#   #", "#   #", "#   #", " ### "),
  V: g("#   #", "#   #", "#   #", "#   #", "#   #", " # # ", "  #  "),
  W: g("#   #", "#   #", "#   #", "# # #", "# # #", "## ##", "#   #"),
  X: g("#   #", "#   #", " # # ", "  #  ", " # # ", "#   #", "#   #"),
  Y: g("#   #", "#   #", " # # ", "  #  ", "  #  ", "  #  ", "  #  "),
  Z: g("#####", "    #", "   # ", "  #  ", " #   ", "#    ", "#####"),
  ":": g("     ", "  #  ", "  #  ", "     ", "  #  ", "  #  ", "     "),
  ".": g("     ", "     ", "     ", "     ", "     ", " ##  ", " ##  "),
  "-": g("     ", "     ", "     ", "#####", "     ", "     ", "     "),
  "+": g("     ", "  #  ", "  #  ", "#####", "  #  ", "  #  ", "     "),
});
GLYPHS[" "] = " ".repeat(35);

const COLS = 28;
const SCRAMBLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

type Row = [time: string, place: string, status: string];

const DEFAULT_SETS: Row[][] = [
  [
    ["09:00", "PORTFOLIO", "LIVE"],
    ["11:30", "TASKITO", "BUILDING"],
    ["14:00", "STOCKPILOT", "V2 NEXT"],
    ["17:00", "BLOG POSTS", "DRAFTS"],
  ],
  [
    ["06:00", "WAKE UP", "ON TIME"],
    ["09:00", "DEEP WORK", "BOARDING"],
    ["13:00", "LUNCH", "DELAYED"],
    ["23:00", "SLEEP", "ON TIME"],
  ],
  [
    ["10:15", "PUNE", "DEPARTED"],
    ["12:40", "BENGALURU", "BOARDING"],
    ["15:05", "HYDERABAD", "ON TIME"],
    ["18:30", "REMOTE", "OPEN"],
  ],
];

function layout(rows: Row[]) {
  return rows.map(([time, place, status]) => (time.padEnd(5) + " " + place.padEnd(13).slice(0, 13) + " " + status.padStart(8).slice(0, 8)).padEnd(COLS));
}

const U = 168; // 28 characters × 6 dot units
const H = 4 * 9;

/**
 * A split-flap style departure board drawn as lit dots. Every few seconds the
 * text scrambles through random characters and settles on the next set, cell
 * by cell from left to right. It pauses off screen and shows plain text for
 * people who prefer reduced motion.
 */
export function DepartureBoard({ sets = DEFAULT_SETS, interval = 4.5 }: { sets?: Row[][]; interval?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const layouts = sets.map(layout);
    let current = layouts[0].map((r) => r.split(""));
    let shown = current;
    let size = { w: 0, h: 0 };

    const draw = (grid: string[][]) => {
      const { w, h } = size;
      ctx.clearRect(0, 0, w, h);
      const style = getComputedStyle(el);
      const on = style.color;
      const unit = w / U;
      const r = unit * 0.36;
      grid.forEach((row, ry) =>
        row.forEach((ch, cx) => {
          const glyph = GLYPHS[ch] ?? GLYPHS[" "];
          for (let i = 0; i < 35; i++) {
            const gx = i % 5;
            const gy = Math.floor(i / 5);
            const x = (cx * 6 + gx + 0.5) * unit;
            const y = (ry * 9 + gy + 0.5) * unit;
            const lit = glyph[i] === "#";
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.globalAlpha = lit ? 1 : 0.09;
            ctx.fillStyle = on;
            if (lit) {
              ctx.shadowColor = on;
              ctx.shadowBlur = unit * 1.4;
            } else ctx.shadowBlur = 0;
            ctx.fill();
          }
        }),
      );
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    };

    const resize = () => {
      const w = el.clientWidth;
      const h = (w * H) / U;
      const dpr = window.devicePixelRatio || 1;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      el.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = { w, h };
      draw(shown);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const theme = new MutationObserver(() => draw(shown));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    if (reduce) return () => (ro.disconnect(), theme.disconnect());

    let index = 0;
    let running: ReturnType<typeof animate> | undefined;
    let timer: ReturnType<typeof setTimeout>;
    let visible = true;

    const flip = () => {
      if (!visible) {
        timer = setTimeout(flip, 800);
        return;
      }
      index = (index + 1) % layouts.length;
      const from = current;
      const to = layouts[index].map((r) => r.split(""));
      const settle = to.map((row, ry) => row.map((_, cx) => 0.15 + (cx / COLS) * 0.45 + ry * 0.04 + Math.random() * 0.2));
      running = animate(0, 1, {
        duration: 1.6,
        ease: "linear",
        onUpdate: (t) => {
          shown = to.map((row, ry) =>
            row.map((ch, cx) => {
              if (from[ry][cx] === ch) return ch;
              if (t >= settle[ry][cx]) return ch;
              return SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
            }),
          );
          draw(shown);
        },
        onComplete: () => {
          current = to;
          shown = to;
          timer = setTimeout(flip, interval * 1000);
        },
      });
    };
    timer = setTimeout(flip, interval * 1000);

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    return () => {
      clearTimeout(timer);
      running?.stop();
      ro.disconnect();
      theme.disconnect();
      io.disconnect();
    };
  }, [sets, interval, reduce]);

  return (
    <div className="w-full border border-box-line bg-[light-dark(#fafafa,#08080a)] p-4 sm:p-6">
      <canvas ref={canvas} role="img" aria-label="Departure board listing what Yash is working on today" className="block w-full text-foreground" />
    </div>
  );
}
