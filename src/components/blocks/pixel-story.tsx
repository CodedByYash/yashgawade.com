"use client";

import { animate, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";

/* ------------------------------------------------------------------ */
/* Scenes: small drawings sampled into a 25×25 grid of pixels          */
/* ------------------------------------------------------------------ */

const N = 25;
type Ctx = CanvasRenderingContext2D;
type Draw = (c: Ctx, frame: 0 | 1) => void;

const stroke = (c: Ctx, w = 1.6) => {
  c.strokeStyle = "#fff";
  c.fillStyle = "#fff";
  c.lineWidth = w;
  c.lineCap = "round";
  c.lineJoin = "round";
};
const line = (c: Ctx, pts: number[][]) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
};
const star = (c: Ctx, x: number, y: number, r: number) => {
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.fill();
};
const zed = (c: Ctx, x: number, y: number, s: number) => line(c, [[x, y], [x + s, y], [x, y + s], [x + s, y + s]]);
const steam = (c: Ctx, x: number, y: number, frame: number) => {
  const o = frame ? 1 : -1;
  c.beginPath();
  c.moveTo(x, y);
  c.bezierCurveTo(x + o * 1.6, y - 1.2, x - o * 1.6, y - 2.4, x, y - 3.6);
  c.stroke();
};

const laptop: Draw = (c, f) => {
  stroke(c);
  c.strokeRect(5, 6, 15, 10);
  c.fillRect(3, 17.5, 19, 2);
  line(c, [[8, 9.5], [f ? 15 : 12, 9.5]]);
  line(c, [[8, 12.5], [f ? 11 : 16, 12.5]]);
};
const coffee: Draw = (c, f) => {
  stroke(c);
  c.strokeRect(7, 11, 9, 8);
  c.beginPath();
  c.arc(17, 14.5, 2.6, -Math.PI / 2, Math.PI / 2);
  c.stroke();
  c.fillRect(5, 20.5, 13, 1.4);
  steam(c, 9.5, 8.5, f);
  steam(c, 13, 8.5, 1 - f);
};
const code: Draw = (c, f) => {
  stroke(c, 1.9);
  line(c, [[9, 7.5], [4, 12.5], [9, 17.5]]);
  line(c, [[16, 7.5], [21, 12.5], [16, 17.5]]);
  line(c, [[14, 6.5], [11, 18.5]]);
  if (f) c.fillRect(8, 21, 9, 1.5);
};
const desk: Draw = (c, f) => {
  stroke(c);
  c.beginPath();
  c.arc(8, 10, 3, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.arc(8, 19, 5.5, Math.PI, 0);
  c.fill();
  c.fillRect(2, 19.5, 21, 1.8);
  c.strokeRect(14, 13.5, 7, 5);
  stroke(c, 2);
  line(c, [[14.5, 5.5], [17.2, 8.2], [22, 3 + (f ? 0.4 : 0)]]);
};
const cloud: Draw = (c, f) => {
  stroke(c, 1.6);
  c.beginPath();
  c.arc(8.5, 13.5, 3.6, Math.PI * 0.5, Math.PI * 1.5);
  c.arc(13, 10, 4.6, Math.PI, Math.PI * 1.9);
  c.arc(18, 14, 3.4, Math.PI * 1.5, Math.PI * 0.5);
  c.closePath();
  c.stroke();
  c.beginPath();
  c.moveTo(7, 20);
  c.quadraticCurveTo(12.5, 23.5, 18, 20);
  c.stroke();
  line(c, [[16.2, 19.6 + (f ? 0.3 : 0)], [18, 20], [17.6, 18.2]]);
};
const react: Draw = (c, f) => {
  stroke(c, 1.2);
  c.beginPath();
  c.arc(12.5, 12.5, 1.7, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.ellipse(12.5, 12.5, 9.5, 3.7, (i * Math.PI) / 3 + (f ? 0.18 : 0), 0, Math.PI * 2);
    c.stroke();
  }
};
const ai: Draw = (c, f) => {
  stroke(c);
  star(c, 11, 13.5, f ? 8 : 9);
  star(c, 19.5, 5.5, f ? 3.6 : 2.6);
  star(c, 19, 19.5, f ? 2.4 : 3.4);
};
const moon = (c: Ctx, f: number, withZ: boolean) => {
  stroke(c);
  c.beginPath();
  c.arc(11, 13, 7.5, 0, Math.PI * 2);
  c.fill();
  c.globalCompositeOperation = "destination-out";
  c.beginPath();
  c.arc(15, 10.5, 6.5, 0, Math.PI * 2);
  c.fill();
  c.globalCompositeOperation = "source-over";
  if (withZ) {
    stroke(c, 1.3);
    zed(c, 16.5, 12 + f, 3);
    zed(c, 19.5, 6 - f, 4);
  } else {
    star(c, 19, 6, f ? 2.2 : 3);
    star(c, 20, 17, f ? 3 : 2);
  }
};
const sleep: Draw = (c, f) => moon(c, f, true);
const windDown: Draw = (c, f) => moon(c, f, false);
const morning: Draw = (c, f) => {
  stroke(c, 1.5);
  c.beginPath();
  c.arc(12.5, 15, 4.6, Math.PI, 0);
  c.fill();
  c.fillRect(3, 16.5, 19, 1.5);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + (i * Math.PI) / 4;
    const r1 = 7.2;
    const r2 = i % 2 === f ? 10.4 : 9.2;
    line(c, [[12.5 + Math.cos(a) * r1, 15 + Math.sin(a) * r1], [12.5 + Math.cos(a) * r2, 15 + Math.sin(a) * r2]]);
  }
};
const meal: Draw = (c, f) => {
  stroke(c);
  c.beginPath();
  c.arc(12.5, 12.5, 8, 0, Math.PI);
  c.fill();
  c.fillRect(3.5, 12, 18, 1.4);
  steam(c, 9, 9.5, f);
  steam(c, 14, 9.5, 1 - f);
  line(c, [[17, 3], [21.5, 10]]);
  line(c, [[19.5, 2.5], [23, 8]]);
};
const music: Draw = (c, f) => {
  stroke(c, 1.9);
  c.beginPath();
  c.arc(12.5, 13, 7, Math.PI, 0);
  c.stroke();
  c.fillRect(4, 12.5, 4, 7);
  c.fillRect(17, 12.5, 4, 7);
  stroke(c, 1.3);
  c.beginPath();
  c.arc(f ? 11 : 13.5, 4, 1.2, 0, Math.PI * 2);
  c.fill();
  line(c, [[(f ? 11 : 13.5) + 1.2, 4], [(f ? 11 : 13.5) + 1.2, 0.8]]);
};
const nap: Draw = (c, f) => {
  stroke(c, 1.7);
  zed(c, 5, 15, 4);
  zed(c, 10, 9.5 - f, 6);
  zed(c, 16.5, 3 + f, 5.5);
};

const SCENES = { laptop, coffee, code, desk, cloud, react, ai, sleep, windDown, morning, meal, music, nap };
type SceneName = keyof typeof SCENES;

/* ------------------------------------------------------------------ */
/* Routine in the owner's time zone                                    */
/* ------------------------------------------------------------------ */

type Slot = { from: number; label: string; scene: SceneName };
const ROUTINE: Slot[] = [
  { from: 0, label: "Sleeping", scene: "sleep" },
  { from: 6, label: "Morning", scene: "morning" },
  { from: 9, label: "Working", scene: "laptop" },
  { from: 13, label: "Lunch", scene: "meal" },
  { from: 14, label: "Free time", scene: "music" },
  { from: 15, label: "Napping", scene: "nap" },
  { from: 17, label: "Working", scene: "laptop" },
  { from: 21, label: "Dinner", scene: "meal" },
  { from: 22, label: "Winding down", scene: "windDown" },
  { from: 23, label: "Sleeping", scene: "sleep" },
];

function nowInZone() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: profile.timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
  const slot = [...ROUTINE].reverse().find((s) => hour >= s.from) ?? ROUTINE[0];
  return { slot, clock: `${String(hour).padStart(2, "0")}:${minute}` };
}

/* ------------------------------------------------------------------ */
/* Particles                                                           */
/* ------------------------------------------------------------------ */

type Target = { x: number; y: number; a: number }[];
const COUNT = N * N;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

function sample(draw: Draw, frame: 0 | 1): Target {
  const c = document.createElement("canvas");
  c.width = c.height = N;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  draw(ctx, frame);
  const data = ctx.getImageData(0, 0, N, N).data;
  const out: Target = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (data[(y * N + x) * 4 + 3] > 120) out.push({ x, y, a: 1 });
  return out;
}

function samplePortrait(img: HTMLImageElement, light: boolean): Target {
  const c = document.createElement("canvas");
  c.width = c.height = N;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, N, N);
  const data = ctx.getImageData(0, 0, N, N).data;
  const lum: number[] = [];
  for (let i = 0; i < COUNT; i++) lum.push((0.3 * data[i * 4] + 0.59 * data[i * 4 + 1] + 0.11 * data[i * 4 + 2]) / 255);
  const lo = Math.min(...lum);
  const hi = Math.max(...lum);
  return lum.map((l, i) => {
    const n = (l - lo) / (hi - lo || 1);
    return { x: i % N, y: Math.floor(i / N), a: 0.06 + 0.94 * Math.pow(light ? 1 - n : n, 1.8) };
  });
}

/**
 * The avatar slot as a 25×25 grid of pixels that tells a short story: pixels
 * scatter, gather into a laptop, a coffee and code, then into the portrait; a
 * shipped tick; then a morph through AWS, React and AI. After that it settles
 * into a live loop that shows what Yash is doing right now in his own time
 * zone. Click it to replay the story. Reduced motion keeps the plain photo.
 */
export function PixelStory({ size = 100 }: { size?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement | null>(null);
  const restart = useRef<() => void>(() => {});
  const [status, setStatus] = useState<{ label: string; clock: string } | null>(null);
  const [ready, setReady] = useState(false);
  const still = !!useReducedMotion();

  useEffect(() => {
    if (still) {
      const t = setTimeout(() => {
        const { slot, clock } = nowInZone();
        setStatus({ label: slot.label, clock });
      }, 0);
      return () => clearTimeout(t);
    }
    const el = canvas.current;
    if (!el) return;
    const ctx = el.getContext("2d")!;
    const dpr = window.devicePixelRatio || 1;
    el.width = el.height = Math.round(size * dpr);
    const pitch = (size * dpr) / N;

    const px = new Float32Array(COUNT);
    const py = new Float32Array(COUNT);
    const pa = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      px[i] = rand(0, N);
      py[i] = rand(0, N);
      pa[i] = rand(0.15, 0.5);
    }
    const render = () => {
      const color = getComputedStyle(el).color;
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.fillStyle = color;
      const s = pitch * 0.78;
      for (let i = 0; i < COUNT; i++) {
        if (pa[i] < 0.02) continue;
        ctx.globalAlpha = pa[i];
        ctx.fillRect(px[i] * pitch + (pitch - s) / 2, py[i] * pitch + (pitch - s) / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };
    const isLight = () => (getComputedStyle(el).color.match(/\d+/g)?.map(Number)[0] ?? 255) < 128;

    let cancelled = false;
    let run = 0;
    let anim: ReturnType<typeof animate> | undefined;
    const waits: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number) => new Promise<void>((r) => waits.push(setTimeout(r, ms)));

    /** Fly every pixel to its place in `target`; unused pixels drift away and fade. */
    const morph = (target: Target, duration = 1.1, stagger = 0.35) =>
      new Promise<void>((resolve) => {
        const fx = Float32Array.from(px);
        const fy = Float32Array.from(py);
        const fa = Float32Array.from(pa);
        const order = Array.from({ length: COUNT }, (_, i) => i).sort((a, b) => Math.round(fy[a]) - Math.round(fy[b]) || fx[a] - fx[b]);
        const tx = new Float32Array(COUNT);
        const ty = new Float32Array(COUNT);
        const ta = new Float32Array(COUNT);
        const delay = new Float32Array(COUNT);
        const bend = new Float32Array(COUNT);
        order.forEach((p, k) => {
          const t = k < target.length ? target[Math.floor((k * target.length) / Math.min(target.length, COUNT))] : null;
          if (t && k < target.length) {
            tx[p] = t.x;
            ty[p] = t.y;
            ta[p] = t.a;
          } else {
            tx[p] = rand(0, N);
            ty[p] = rand(0, N);
            ta[p] = 0;
          }
          delay[p] = Math.random() * stagger;
          bend[p] = rand(-2.5, 2.5);
        });
        anim = animate(0, 1, {
          duration: duration + stagger,
          ease: "linear",
          onUpdate: (t) => {
            for (let i = 0; i < COUNT; i++) {
              const raw = Math.min(1, Math.max(0, (t * (duration + stagger) - delay[i]) / duration));
              const e = 1 - Math.pow(1 - raw, 3);
              px[i] = fx[i] + (tx[i] - fx[i]) * e + Math.sin(raw * Math.PI) * bend[i];
              py[i] = fy[i] + (ty[i] - fy[i]) * e;
              pa[i] = fa[i] + (ta[i] - fa[i]) * e;
            }
            render();
          },
          onComplete: () => resolve(),
        });
      });

    /** Hold a scene, toggling between its two frames. Stops when `until` resolves. */
    const hold = async (name: SceneName, ms: number, token: number) => {
      const frames = [sample(SCENES[name], 0), sample(SCENES[name], 1)] as const;
      let f: 0 | 1 = 0;
      const end = Date.now() + ms;
      while (Date.now() < end && token === run && !cancelled) {
        await wait(Math.min(650, Math.max(0, end - Date.now())));
        if (token !== run || cancelled || Date.now() >= end) break;
        f = f ? 0 : 1;
        await morph(frames[f], 0.22, 0.05);
      }
    };

    const scene = async (name: SceneName, hold_ms: number, token: number) => {
      await morph(sample(SCENES[name], 0));
      await hold(name, hold_ms, token);
    };

    const start = async () => {
      const token = ++run;
      anim?.stop();
      waits.forEach(clearTimeout);
      setStatus(null);
      const alive = () => token === run && !cancelled;
      await wait(400);
      for (const name of ["laptop", "coffee", "code"] as const) {
        if (!alive()) return;
        await scene(name, 800, token);
      }
      if (!alive()) return;
      if (photo.current) await morph(samplePortrait(photo.current, isLight()), 1.4, 0.5);
      await wait(1000);
      for (const name of ["desk", "cloud", "react", "ai", "laptop"] as const) {
        if (!alive()) return;
        await scene(name, 900, token);
      }
      // Live loop: show what the owner is doing right now, and follow the clock.
      let shown: string | null = null;
      while (alive()) {
        const { slot, clock } = nowInZone();
        setStatus({ label: slot.label, clock });
        if (slot.scene !== shown) {
          shown = slot.scene;
          await morph(sample(SCENES[slot.scene], 0), 1.2, 0.4);
        }
        await hold(slot.scene, 30_000, token);
      }
    };
    restart.current = () => void start();

    const img = new window.Image();
    img.onload = () => {
      photo.current = img;
      if (cancelled) return;
      render();
      setReady(true);
      void start();
    };
    img.src = profile.avatar;
    const theme = new MutationObserver(() => render());
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      cancelled = true;
      run++;
      anim?.stop();
      waits.forEach(clearTimeout);
      theme.disconnect();
    };
  }, [size, still]);

  const replay = useCallback(() => restart.current(), []);
  const label = status ? `Right now in ${profile.location ?? "Pune"}: ${status.label}, ${status.clock} ${profile.timeZoneLabel}` : "Yash's pixel story";

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={replay}
        disabled={still}
        aria-label={`${label}. Activate to replay the story.`}
        title={status ? `${status.clock} ${profile.timeZoneLabel}` : undefined}
        className="relative block overflow-hidden rounded-full"
        style={{ width: size, height: size }}
      >
        <Image
          src={profile.avatar}
          alt={profile.name}
          width={size}
          height={size}
          priority
          className="absolute inset-0 size-full rounded-full object-cover transition-opacity duration-300"
          style={{ opacity: ready && !still ? 0 : 1 }}
        />
        {!still && <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full text-foreground" style={{ opacity: ready ? 1 : 0 }} />}
      </button>
      <p
        aria-live="off"
        className="flex h-6 items-center justify-center gap-1.5 border-t border-dashed border-line font-mono text-[10px] uppercase leading-none tracking-wide text-muted"
        style={{ width: size }}
      >
        {status ? (
          <>
            <span aria-hidden className="size-1.5 rounded-full bg-[#34c759]" />
            {status.label}
          </>
        ) : (
          "Story"
        )}
      </p>
    </div>
  );
}
