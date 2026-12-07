"use client";

import { motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { IconSwap } from "@/components/icon-swap";
import { ease } from "@/lib/motion";

/** Blocks longer than this start as a small window. */
const PREVIEW_LINES = 5;
const COLLAPSE_AFTER = 7;

/**
 * Code block from the highlighter: the language label and a copy button sit
 * in the top-right corner. Copy reads the text that is actually on screen, so
 * highlighted lines and colours never leak into the clipboard. Long blocks
 * start as a five-line window; "Show all" opens the rest.
 */
export function CodeBlock({ children, ...props }: React.ComponentProps<"pre">) {
  const ref = useRef<HTMLPreElement>(null);
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const [windowHeight, setWindowHeight] = useState<number | null>(null);
  const [lines, setLines] = useState(0);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const language = (props as Record<string, unknown>)["data-language"] as string | undefined;

  useLayoutEffect(() => {
    const pre = ref.current;
    if (!pre) return;
    const measure = () => {
      const all = pre.querySelectorAll("[data-line]");
      setLines(all.length);
      if (all.length <= COLLAPSE_AFTER) return setWindowHeight(null);
      const top = pre.getBoundingClientRect().top;
      const edge = all[PREVIEW_LINES].getBoundingClientRect().top;
      setWindowHeight(Math.round(edge - top));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(ref.current?.textContent ?? "");
      setState("copied");
    } catch {
      setState("error");
    }
    setTimeout(() => setState("idle"), 1800);
  }

  const collapsible = windowHeight !== null;
  const closed = collapsible && !open;

  return (
    <div className="relative">
      <div className="absolute right-2 top-2 z-10 flex items-center gap-2 font-mono text-[11px] text-muted">
        {language && language !== "plaintext" && <span aria-hidden>{language}</span>}
        <button
          type="button"
          onClick={copy}
          aria-label="Copy code"
          className="grid size-7 place-items-center rounded-sm border border-dashed border-chip-line bg-background text-nav-muted transition-colors hover:text-foreground"
        >
          <IconSwap active={state === "copied"} from="hugeicons:copy-01" to="hugeicons:tick-02" size={14} />
        </button>
        <span role="status" className="sr-only">
          {state === "copied" ? "Code copied" : state === "error" ? "Could not copy" : ""}
        </span>
      </div>
      <motion.div
        initial={false}
        animate={{ height: collapsible ? (open ? "auto" : windowHeight) : "auto" }}
        transition={reduce ? { duration: 0 } : { duration: 0.4, ease }}
        className="relative overflow-hidden"
      >
        <pre ref={ref} {...props} className={closed ? "!overflow-y-hidden" : undefined}>
          {children}
        </pre>
        {closed && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-chip to-transparent"
          />
        )}
      </motion.div>
      {collapsible && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="group flex w-full items-center justify-center gap-1.5 border-t border-dashed border-chip-line py-1.5 font-mono text-[11px] text-nav-muted transition-colors hover:bg-background hover:text-foreground"
        >
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3, ease }} className="flex">
            <Icon name="hugeicons:arrow-down-01" size={14} />
          </motion.span>
          {open ? "Show less" : `Show all ${lines} lines`}
        </button>
      )}
    </div>
  );
}
