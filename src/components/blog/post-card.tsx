"use client";

import Link from "next/link";
import { motion, type Variants } from "motion/react";
import { CoverArt, type ArtName } from "@/components/blog/cover-art";
import { ease } from "@/lib/motion";

// The card runs its own variants (it has to: an element with a hover state does
// not inherit "hidden" and "show" from a parent). `custom` is the column, so
// the right-hand card follows the left one by a beat.
const card: Variants = {
  hidden: { opacity: 0, y: 56, filter: "blur(8px)" },
  show: (column: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.9, ease, delay: column * 0.14 },
  }),
  hover: { y: -4, transition: { duration: 0.4, ease } },
};

/**
 * One post in the blog grid. The whole card is the link (the title's ::after
 * stretches over it); the tags, passed in as children, sit above it so they
 * stay clickable. Hovering lifts the card and sends a ripple through the
 * cover art.
 */
export function PostCard({
  slug,
  index,
  title,
  date,
  dateLabel,
  minutes,
  cover,
  art,
  draft,
  children,
}: {
  slug: string;
  index: number;
  title: string;
  date: string;
  dateLabel: string;
  minutes: number;
  cover?: string;
  art?: ArtName;
  draft?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <motion.li
      variants={card}
      custom={index % 2}
      initial="hidden"
      whileInView="show"
      whileHover="hover"
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      className="relative flex flex-col gap-3 border border-box-line bg-[light-dark(#fafafa,#101012)] p-4"
    >
      <div className="relative h-[200px] w-full overflow-hidden border border-dashed border-line bg-background sm:h-[250px]">
        <CoverArt slug={slug} art={art} cover={cover} alt="" />
        {draft && (
          <span className="absolute left-2 top-2 border border-dashed border-tag-line-first bg-background px-2 py-0.5 font-mono text-[11px] uppercase text-foreground">
            Draft
          </span>
        )}
      </div>
      <h2 className="text-xl font-bold leading-[1.3]">
        <Link href={`/blogs/${slug}`} className="after:absolute after:inset-0 after:content-['']">
          {title}
        </Link>
      </h2>
      <p className="flex items-center justify-between text-xs font-medium">
        <time dateTime={date}>{dateLabel}</time>
        <span>{minutes} min read</span>
      </p>
      {children}
    </motion.li>
  );
}
