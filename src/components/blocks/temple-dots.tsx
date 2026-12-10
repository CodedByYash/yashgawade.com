"use client";

import { animate, AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { H, inkMap, TEMPLES, W, type SceneId } from "./temple-scenes";

const COUNT = W * H;
const alphaOf = (ink: number) => 0.03 + 0.97 * Math.pow(ink, 1.5);
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const hash = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * A grid of dots with one particle per cell. A particle either rests in its
 * cell, is revealed row by row, or flies to a cell of the next scene. Lit dots
 * take their colour from the canvas's text colour, so it follows the theme.
 */
function createStage(el: HTMLCanvasElement) {
  const ctx = el.getContext("2d")!;
  const px = new Float32Array(COUNT);
  const py = new Float32Array(COUNT);
  const pa = new Float32Array(COUNT);
  let size = 0;
  let running: ReturnType<typeof animate> | undefined;

  const render = () => {
    const pitch = size / W;
    const dot = pitch * 0.64;
    const inset = (pitch - dot) / 2;
    ctx.clearRect(0, 0, el.width, el.height);
    ctx.fillStyle = getComputedStyle(el).color;
    for (let i = 0; i < COUNT; i++) {
      const a = pa[i];
      if (a < 0.02) continue;
      ctx.globalAlpha = a;
      ctx.fillRect(px[i] * pitch + inset, py[i] * pitch + inset, dot, dot);
    }
    ctx.globalAlpha = 1;
  };

  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    const w = el.clientWidth;
    el.width = Math.round(w * dpr);
    el.height = Math.round((w * H * dpr) / W);
    size = el.width;
    render();
  };

  const place = (ink: Float32Array) => {
    for (let i = 0; i < COUNT; i++) {
      px[i] = i % W;
      py[i] = Math.floor(i / W);
      pa[i] = alphaOf(ink[i]);
    }
  };

  return {
    render,
    resize,
    stop: () => running?.stop(),
    /** Draw a scene at rest. */
    show(ink: Float32Array) {
      place(ink);
      render();
    },
    /** Hide everything. */
    clear() {
      pa.fill(0);
      render();
    },
    /** Reveal a scene from the top row down, with a bright scan line at the front. */
    reveal(ink: Float32Array, seconds = 3.4) {
      place(ink);
      const base = Float32Array.from(pa);
      running?.stop();
      return new Promise<void>((resolve) => {
        running = animate(0, 1, {
          duration: seconds,
          ease: [0.4, 0, 0.2, 1],
          onUpdate: (t) => {
            const front = t * (H + 8) - 3;
            for (let i = 0; i < COUNT; i++) {
              const y = Math.floor(i / W) + hash(i) * 1.6;
              const d = front - y;
              pa[i] = d < 0 ? 0 : d < 5 ? base[i] + (1 - base[i]) * (1 - d / 5) : base[i];
            }
            render();
          },
          onComplete: resolve,
        });
      });
    },
    /** Throw the particles to random places as loose, dim pixels. */
    scatter() {
      for (let i = 0; i < COUNT; i++) {
        px[i] = rand(-6, W + 6);
        py[i] = rand(-6, H + 6);
        pa[i] = rand(0.12, 0.5);
      }
      render();
    },
    /** Send every particle to a cell of `ink`. Bright particles go to bright cells. */
    morph(ink: Float32Array, seconds = 2.2, stagger = 1) {
      const fx = Float32Array.from(px);
      const fy = Float32Array.from(py);
      const fa = Float32Array.from(pa);
      const key = (v: number) => v + Math.random() * 0.05;
      const parts = Array.from({ length: COUNT }, (_, i) => i).sort((a, b) => key(fa[b]) - key(fa[a]));
      const cells = Array.from({ length: COUNT }, (_, i) => i).sort((a, b) => key(ink[b]) - key(ink[a]));
      const tx = new Float32Array(COUNT);
      const ty = new Float32Array(COUNT);
      const ta = new Float32Array(COUNT);
      const delay = new Float32Array(COUNT);
      const bend = new Float32Array(COUNT);
      for (let k = 0; k < COUNT; k++) {
        const p = parts[k];
        const c = cells[k];
        tx[p] = c % W;
        ty[p] = Math.floor(c / W);
        ta[p] = alphaOf(ink[c]);
        delay[p] = Math.random() * stagger;
        bend[p] = rand(-6, 6);
      }
      running?.stop();
      const total = seconds + stagger;
      return new Promise<void>((resolve) => {
        running = animate(0, 1, {
          duration: total,
          ease: "linear",
          onUpdate: (t) => {
            for (let i = 0; i < COUNT; i++) {
              const raw = Math.min(1, Math.max(0, (t * total - delay[i]) / seconds));
              const e = 1 - Math.pow(1 - raw, 3);
              px[i] = fx[i] + (tx[i] - fx[i]) * e + Math.sin(raw * Math.PI) * bend[i];
              py[i] = fy[i] + (ty[i] - fy[i]) * e;
              pa[i] = fa[i] + (ta[i] - fa[i]) * e;
            }
            render();
          },
          onComplete: resolve,
        });
      });
    },
  };
}

type Stage = ReturnType<typeof createStage>;

/** Shared frame: the canvas, a replay button and a caption. */
function Frame({
  setup,
  children,
  replayLabel = "Replay",
}: {
  setup: (stage: Stage, play: { cancelled: () => boolean }) => void | (() => void);
  children?: React.ReactNode;
  replayLabel?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const [seen, setSeen] = useState(false);
  const [run, setRun] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const stage = createStage(el);
    stageRef.current = stage;
    stage.resize();
    const ro = new ResizeObserver(() => stage.resize());
    ro.observe(el);
    const theme = new MutationObserver(() => stage.render());
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    let dead = false;
    let cleanup: void | (() => void);
    if (reduce) stage.show(inkMap("chureito"));
    else if (seen) cleanup = setup(stage, { cancelled: () => dead });
    else stage.clear();
    return () => {
      dead = true;
      stage.stop();
      ro.disconnect();
      theme.disconnect();
      if (cleanup) cleanup();
    };
    // `setup` is created inline by each variant and never changes behaviour.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, run, reduce]);

  return (
    <div ref={box} className="w-full border border-box-line bg-[light-dark(#fafafa,#08080a)]">
      <div className="relative">
        <canvas ref={canvas} role="img" aria-label="Monochrome dot-matrix Japanese temple landscape" className="block aspect-[140/84] w-full text-foreground" />
        <button
          type="button"
          onClick={() => setRun((n) => n + 1)}
          aria-label={replayLabel}
          className="absolute right-2 top-2 grid size-8 place-items-center border border-dashed border-chip-line bg-background/70 text-nav-muted backdrop-blur transition-colors hover:text-foreground"
        >
          <Icon name="hugeicons:repeat" size={16} />
        </button>
      </div>
      {children}
    </div>
  );
}

function Caption({ index = 0 }: { index?: number }) {
  const t = TEMPLES[index];
  return (
    <div className="flex flex-col gap-1 border-t border-dashed border-chip-line px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between">
      <p className="text-sm font-semibold">{t.name}</p>
      <p className="font-mono text-xs text-muted">{t.place}</p>
    </div>
  );
}

/** Version 1: the temple appears from the top down behind a bright scan line. */
export function TempleReveal() {
  return (
    <Frame
      setup={(stage) => {
        void stage.reveal(inkMap("chureito"));
      }}
    >
      <Caption index={0} />
    </Frame>
  );
}

/** Version 2: loose pixels drift together and form the temple. */
export function TempleGather() {
  return (
    <Frame
      setup={(stage) => {
        stage.scatter();
        void stage.morph(inkMap("chureito"), 2.6, 1.4);
      }}
    >
      <Caption index={0} />
    </Frame>
  );
}

/** Version 3: the same pixels rearrange from one temple to the next, with a note about each. */
export function TempleMorph() {
  const [index, setIndex] = useState(0);
  const jump = useRef<(i: number) => void>(() => {});
  const reduce = useReducedMotion();

  return (
    <Frame
      replayLabel="Restart tour"
      setup={(stage, play) => {
        let current = 0;
        let timer: ReturnType<typeof setTimeout>;
        let busy = false;
        const go = async (next: number) => {
          if (busy || play.cancelled()) return;
          busy = true;
          current = next;
          setIndex(next);
          await stage.morph(inkMap(TEMPLES[next].id), 2.2, 0.9);
          busy = false;
          if (!play.cancelled()) timer = setTimeout(() => void go((current + 1) % TEMPLES.length), 4200);
        };
        jump.current = (i) => {
          clearTimeout(timer);
          void go(i);
        };
        stage.scatter();
        setIndex(0);
        void (async () => {
          await stage.morph(inkMap(TEMPLES[0].id), 2.4, 1.2);
          if (!play.cancelled()) timer = setTimeout(() => void go(1), 4200);
        })();
        return () => clearTimeout(timer);
      }}
    >
      <div className="border-t border-dashed border-chip-line px-4 py-4">
        <div className="min-h-[7.5rem] sm:min-h-[5.5rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={TEMPLES[index].id}
              initial={reduce ? false : { opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduce ? undefined : { opacity: 0, y: -8, filter: "blur(6px)" }}
              transition={{ duration: 0.4, ease }}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <p className="text-sm font-semibold">{TEMPLES[index].name}</p>
                <p className="font-mono text-xs text-muted">{TEMPLES[index].place}</p>
              </div>
              <p className="mt-2 max-w-[62ch] text-sm leading-6 text-muted">{TEMPLES[index].fact}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="mt-3 flex gap-2">
          {TEMPLES.map((t, i) => (
            <button
              key={t.id}
              type="button"
              onClick={() => jump.current(i)}
              aria-label={`Show ${t.name}`}
              aria-current={i === index}
              className={cn(
                "h-1.5 flex-1 border border-dashed border-chip-line transition-colors",
                i === index ? "bg-foreground" : "bg-transparent hover:bg-chip-line",
              )}
            />
          ))}
        </div>
      </div>
    </Frame>
  );
}

export type { SceneId };
