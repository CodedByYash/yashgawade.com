"use client";

import { motion, useReducedMotion } from "motion/react";
import { Icon } from "@/components/icon";
import { stack } from "@/data/stack";

const items = stack.flatMap((group) => group.items);

function Row({ list, reverse, seconds }: { list: typeof items; reverse?: boolean; seconds: number }) {
  const reduce = useReducedMotion();
  // The list is doubled and the track slides by exactly one copy, so the loop has no seam.
  const track = [...list, ...list];
  return (
    <div className="group flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
      <motion.ul
        className="flex shrink-0 items-center gap-3 pr-3"
        animate={reduce ? undefined : { x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{ duration: seconds, ease: "linear", repeat: Infinity }}
      >
        {track.map((item, i) => (
          <li key={`${item.name}-${i}`} aria-hidden={i >= list.length}>
            <motion.a
              href={item.href}
              target="_blank"
              rel="noreferrer"
              tabIndex={i >= list.length ? -1 : 0}
              whileHover={reduce ? undefined : { y: -3 }}
              className="flex h-12 items-center gap-2.5 border border-dashed border-chip-line bg-chip px-4 text-nav-muted transition-colors hover:border-foreground hover:text-foreground"
            >
              <Icon name={item.icon} size={22} />
              <span className="whitespace-nowrap text-sm font-medium">{item.name}</span>
            </motion.a>
          </li>
        ))}
      </motion.ul>
    </div>
  );
}

/** Two rows of stack logos drifting in opposite directions; edges fade out and each logo links to its site. */
export function LogoCloud() {
  const half = Math.ceil(items.length / 2);
  return (
    <div className="flex w-full flex-col gap-3 py-2">
      <Row list={items.slice(0, half)} seconds={38} />
      <Row list={items.slice(half)} seconds={44} reverse />
    </div>
  );
}
