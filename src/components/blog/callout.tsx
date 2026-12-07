"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import { Icon } from "@/components/icon";
import { ease } from "@/lib/motion";

const AMBER = "245, 176, 30";

/** A light bulb that switches on: the glass fills, the filament draws, rays burst out. */
function Bulb() {
  const ray = (d: string, i: number) => (
    <motion.path
      key={d}
      d={d}
      variants={{
        rest: { pathLength: 0, opacity: 0 },
        hover: { pathLength: 1, opacity: 1, transition: { duration: 0.25, delay: 0.05 + i * 0.03, ease } },
      }}
    />
  );
  return (
    <motion.svg
      viewBox="0 0 24 24"
      width={22}
      height={22}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      variants={{ rest: { y: 0, rotate: 0 }, hover: { y: -1, rotate: [0, -6, 5, 0], transition: { duration: 0.5, ease } } }}
      style={{ overflow: "visible" }}
    >
      <motion.path
        d="M12 5.5a5 5 0 0 0-3 9c.5.4.8 1 .8 1.6V17.5h4.4v-1.4c0-.6.3-1.2.8-1.6a5 5 0 0 0-3-9z"
        variants={{
          rest: { fill: `rgba(${AMBER}, 0)` },
          hover: { fill: `rgba(${AMBER}, 0.38)`, transition: { duration: 0.3 } },
        }}
      />
      <motion.path
        d="M10.6 12.2 12 13.6l1.4-1.4"
        variants={{ rest: { pathLength: 0.5, opacity: 0.6 }, hover: { pathLength: 1, opacity: 1, transition: { duration: 0.3 } } }}
      />
      <path d="M10 20h4M11 22h2" />
      {ray("M12 1.2v1.6", 0)}
      {ray("M4.6 4.2l1.2 1.2", 1)}
      {ray("M19.4 4.2l-1.2 1.2", 1)}
      {ray("M2 11h1.8", 2)}
      {ray("M22 11h-1.8", 2)}
    </motion.svg>
  );
}

const icon: Record<string, Variants> = {
  note: { rest: { rotate: 0, scale: 1 }, hover: { rotate: [0, -12, 12, 0], scale: 1.15, transition: { duration: 0.5, ease } } },
  warning: { rest: { x: 0, scale: 1 }, hover: { x: [0, -2.5, 2.5, -2, 2, 0], scale: 1.12, transition: { duration: 0.45 } } },
};

const kinds = {
  note: { icon: "hugeicons:information-circle", label: "Note", tint: "light-dark(oklch(0.55 0.15 250), oklch(0.78 0.12 250))" },
  tip: { icon: null, label: "Tip", tint: "light-dark(oklch(0.58 0.14 75), oklch(0.83 0.15 85))" },
  warning: { icon: "hugeicons:alert-02", label: "Warning", tint: "light-dark(oklch(0.55 0.19 28), oklch(0.75 0.15 30))" },
} as const;

/** <Callout type="note" | "tip" | "warning" title="…"> */
export function Callout({
  type = "note",
  title,
  children,
}: {
  type?: keyof typeof kinds;
  title?: string;
  children: React.ReactNode;
}) {
  const kind = kinds[type];
  const reduce = useReducedMotion();
  return (
    <motion.aside
      initial="rest"
      whileHover={reduce ? undefined : "hover"}
      animate="rest"
      variants={{ rest: { y: 0 }, hover: { y: -2, transition: { duration: 0.2, ease } } }}
      style={{ "--tint": kind.tint } as React.CSSProperties}
      className="relative mt-5 flex gap-3.5 overflow-hidden border border-dashed border-[color-mix(in_oklab,var(--tint)_45%,transparent)] bg-[color-mix(in_oklab,var(--tint)_7%,var(--chip))] px-4 py-3.5 transition-[background-color,border-color] duration-200 hover:border-[color-mix(in_oklab,var(--tint)_85%,transparent)] hover:bg-[color-mix(in_oklab,var(--tint)_13%,var(--chip))]"
    >
      <motion.span
        aria-hidden
        className="absolute inset-y-0 left-0 w-0.5 origin-top bg-(--tint)"
        variants={{ rest: { scaleY: 0.3 }, hover: { scaleY: 1, transition: { duration: 0.3, ease } } }}
      />
      <motion.span
        className="mt-0.5 flex size-[22px] shrink-0 items-center justify-center text-(--tint)"
        variants={type === "tip" ? undefined : icon[type]}
      >
        {type === "tip" ? <Bulb /> : <Icon name={kind.icon!} size={22} />}
      </motion.span>
      <div className="min-w-0 text-[14px] leading-6 [&>p]:mt-2 [&>p:first-of-type]:mt-0">
        <p className="mb-1 text-[16px] font-semibold leading-6 tracking-tight text-foreground">{title ?? kind.label}</p>
        {children}
      </div>
    </motion.aside>
  );
}
