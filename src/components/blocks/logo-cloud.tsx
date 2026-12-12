"use client";

import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { ease } from "@/lib/motion";
import { stack, type StackItem } from "@/data/stack";

const items = stack.flatMap((group) => group.items);
const FEATURED = ["Typescript", "React", "Next.js", "Tailwind CSS", "Node.js", "PostgreSQL"]
  .map((name) => items.find((i) => i.name === name))
  .filter((i): i is StackItem => !!i);
const mask = "[mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]";

function Logo({ item, tabIndex }: { item: StackItem; tabIndex?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.a
      href={item.href}
      target="_blank"
      rel="noreferrer"
      tabIndex={tabIndex}
      whileHover={reduce ? undefined : { y: -3 }}
      className="flex h-12 items-center gap-2.5 border border-dashed border-chip-line bg-chip px-4 text-nav-muted transition-colors hover:border-foreground hover:text-foreground"
    >
      <Icon name={item.icon} size={22} />
      <span className="whitespace-nowrap text-sm font-medium">{item.name}</span>
    </motion.a>
  );
}

/**
 * One row of logos that drifts sideways. The speed eases to zero while the
 * pointer (or keyboard focus) is over the row and eases back up when it leaves.
 * The list is doubled so the loop has no seam.
 */
function Track({ list, reverse, seconds }: { list: StackItem[]; reverse?: boolean; seconds: number }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const speed = useSpring(1, { stiffness: 90, damping: 20 });
  const half = useRef<HTMLUListElement>(null);
  const track = [...list, ...list];

  useAnimationFrame((_, delta) => {
    const el = half.current;
    if (!el || reduce) return;
    const width = el.scrollWidth / 2;
    const next = x.get() + ((reverse ? 1 : -1) * (width / seconds / 1000) * delta * speed.get());
    x.set(((next % width) - width) % width);
  });

  return (
    <div
      className={`flex overflow-hidden py-3 ${mask}`}
      onPointerEnter={() => speed.set(0)}
      onPointerLeave={() => speed.set(1)}
      onFocusCapture={() => speed.set(0)}
      onBlurCapture={() => speed.set(1)}
    >
      <motion.ul ref={half} style={{ x }} className="flex shrink-0 items-center gap-3 pr-3">
        {track.map((item, i) => (
          <li key={`${item.name}-${i}`} aria-hidden={i >= list.length}>
            <Logo item={item} tabIndex={i >= list.length ? -1 : 0} />
          </li>
        ))}
      </motion.ul>
    </div>
  );
}

/** Two rows drifting in opposite directions. Hover or focus pauses them. */
export function LogoCloud() {
  const half = Math.ceil(items.length / 2);
  return (
    <div className="flex w-full flex-col gap-3 py-2">
      <Track list={items.slice(0, half)} seconds={38} />
      <Track list={items.slice(half)} seconds={44} reverse />
    </div>
  );
}

/** A single drifting row. */
export function LogoMarquee() {
  return (
    <div className="w-full py-2">
      <Track list={items} seconds={60} />
    </div>
  );
}

/** One row where each logo rises into place from below, left to right, 0.1s after the one before. */
export function LogoReveal() {
  const reduce = useReducedMotion();
  const [run, setRun] = useState(0);
  return (
    <div className="w-full py-2">
      <motion.ul
        key={run}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        className="flex flex-nowrap items-center justify-start gap-3 overflow-x-auto pb-2 pt-3 sm:justify-center sm:overflow-visible"
      >
        {FEATURED.map((item, i) => (
          <motion.li
            key={item.name}
            className="shrink-0"
            variants={{
              hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 28, filter: "blur(6px)" },
              show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.55, ease, delay: i * 0.1 } },
            }}
          >
            <Logo item={item} />
          </motion.li>
        ))}
      </motion.ul>
      <button
        type="button"
        onClick={() => setRun((n) => n + 1)}
        className="mx-auto mt-4 block font-mono text-xs text-muted transition-colors hover:text-foreground"
      >
        Replay
      </button>
    </div>
  );
}

const SLOTS = 6;

/**
 * A row of slots. Every few seconds each slot swaps its logo for the next one,
 * starting at the left and rippling right. "swap" slides the old logo out and
 * the new one in; "flip" turns it over like a card, through a blur.
 */
function Slots({ kind }: { kind: "swap" | "flip" }) {
  const reduce = useReducedMotion();
  const [offsets, setOffsets] = useState(() => Array.from({ length: SLOTS }, (_, i) => i));

  useEffect(() => {
    if (reduce) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const tick = setInterval(() => {
      for (let k = 0; k < SLOTS; k++) {
        timers.push(setTimeout(() => setOffsets((o) => o.map((v, i) => (i === k ? v + SLOTS : v))), k * 130));
      }
    }, 3200);
    return () => {
      clearInterval(tick);
      timers.forEach(clearTimeout);
    };
  }, [reduce]);

  const enter = kind === "swap" ? { opacity: 0, x: 36, filter: "blur(6px)" } : { opacity: 0, rotateX: -90, filter: "blur(10px)" };
  const exit = kind === "swap" ? { opacity: 0, x: -36, filter: "blur(6px)" } : { opacity: 0, rotateX: 90, filter: "blur(10px)" };
  const rest = kind === "swap" ? { opacity: 1, x: 0, filter: "blur(0px)" } : { opacity: 1, rotateX: 0, filter: "blur(0px)" };

  return (
    <div className="grid w-full grid-cols-2 gap-3 py-2 sm:grid-cols-3 lg:grid-cols-6" style={{ perspective: 700 }}>
      {offsets.map((offset, slot) => {
        const item = items[offset % items.length];
        return (
          <div key={slot} className="relative mt-3 h-[72px] overflow-hidden" style={kind === "flip" ? { overflow: "visible" } : undefined}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={item.name}
                initial={enter}
                animate={rest}
                exit={exit}
                transition={{ duration: 0.5, ease }}
                className="absolute inset-0"
              >
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex size-full flex-col items-center justify-center gap-1.5 border border-dashed border-chip-line bg-chip px-2 text-nav-muted transition-colors hover:border-foreground hover:text-foreground"
                >
                  <Icon name={item.icon} size={22} />
                  <span className="max-w-full truncate text-xs font-medium">{item.name}</span>
                </a>
              </motion.div>
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export const LogoSwap = () => <Slots kind="swap" />;
export const LogoFlip = () => <Slots kind="flip" />;

const VARIANTS = [
  { label: "Two-row cloud", node: <LogoCloud /> },
  { label: "Single-row marquee", node: <LogoMarquee /> },
  { label: "Reveal, bottom to top", node: <LogoReveal /> },
  { label: "Swap, left to right", node: <LogoSwap /> },
  { label: "Flip with blur", node: <LogoFlip /> },
];

/** Every logo cloud version on one page, each under a small label. */
export function LogoCloudShowcase() {
  return (
    <div className="flex w-full flex-col gap-8">
      {VARIANTS.map((v) => (
        <section key={v.label}>
          <p className="mb-1 font-mono text-xs text-muted">{v.label}</p>
          {v.node}
        </section>
      ))}
    </div>
  );
}
