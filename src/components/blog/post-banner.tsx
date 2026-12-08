"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { CoverArt, type ArtName } from "@/components/blog/cover-art";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

// The cover art's shine and ripple listen for "hidden", "show" and "hover" from their parent.
const banner: Variants = {
  hidden: { opacity: 0, y: 24, filter: "blur(8px)", clipPath: "inset(0 0 100% 0)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", clipPath: "inset(0 0 0% 0)", transition: { duration: 0.9, ease } },
  hover: {},
};

type Part = { slug: string; title: string; part: number };

/** Five connected dots, one per post in the series. The current one is lit; the rest link to their posts. */
function SeriesStrip({ series, parts, currentSlug }: { series: string; parts: Part[]; currentSlug: string }) {
  const reduce = useReducedMotion();
  const current = parts.findIndex((p) => p.slug === currentSlug);
  return (
    <nav aria-label={`${series} series`} className="mt-4">
      <p className="font-mono text-xs text-muted">
        {series} · Part {current + 1} of {parts.length}
      </p>
      <ol className="relative mt-3 flex items-center justify-between">
        <motion.span
          aria-hidden
          className="absolute inset-x-2.5 top-1/2 h-px origin-left border-t border-dashed border-chip-line"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, ease, delay: 0.3 }}
        />
        {parts.map((part, i) => {
          const here = i === current;
          return (
            <motion.li
              key={part.slug}
              className="relative"
              initial={reduce ? false : { opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease, delay: 0.35 + i * 0.1 }}
            >
              {here ? (
                <span
                  aria-current="page"
                  title={part.title}
                  className="relative grid size-5 place-items-center rounded-full border border-foreground bg-background"
                >
                  <span className="size-2 rounded-full bg-foreground" />
                  {!reduce && (
                    <motion.span
                      aria-hidden
                      className="absolute inset-0 rounded-full border border-foreground"
                      animate={{ scale: [1, 1.9], opacity: [0.5, 0] }}
                      transition={{ duration: 1.8, ease: "easeOut", repeat: Infinity }}
                    />
                  )}
                </span>
              ) : (
                <motion.span whileHover={reduce ? undefined : { scale: 1.25 }} className="block">
                  <Link
                    href={`/blogs/${part.slug}`}
                    title={part.title}
                    aria-label={`Part ${i + 1}: ${part.title}`}
                    className={cn(
                      "grid size-5 place-items-center rounded-full border border-dashed border-chip-line bg-background transition-colors hover:border-foreground",
                    )}
                  >
                    <span className="size-1.5 rounded-full bg-muted" />
                  </Link>
                </motion.span>
              )}
            </motion.li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Large cover art under the post title, plus the series strip when the post belongs to one. */
export function PostBanner({
  slug,
  title,
  art,
  cover,
  series,
  parts,
}: {
  slug: string;
  title: string;
  art?: ArtName;
  cover?: string;
  series?: string;
  parts: Part[];
}) {
  const reduce = useReducedMotion();
  return (
    <div>
      <motion.div
        variants={banner}
        initial={reduce ? "show" : "hidden"}
        animate="show"
        whileHover="hover"
        className="relative h-[200px] overflow-hidden border border-box-line bg-[light-dark(#fafafa,#101012)] sm:h-[280px]"
      >
        <CoverArt slug={slug} art={art} cover={cover} alt={title} />
      </motion.div>
      {series && parts.length > 1 && <SeriesStrip series={series} parts={parts} currentSlug={slug} />}
    </div>
  );
}
