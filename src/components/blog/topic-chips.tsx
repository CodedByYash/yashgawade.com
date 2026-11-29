import Link from "next/link";
import { Item, March, Stagger } from "@/components/motion";

/** Dashed topic chips with post counts; each links to its tag page. */
export function TopicChips({ topics }: { topics: { label: string; slug: string; count: number }[] }) {
  if (topics.length === 0) return null;
  return (
    <Stagger aria-label="Topics" dir="right" speed="fast" offset={3} className="flex flex-wrap gap-2.5 py-[3px] pr-6">
      {topics.map(({ label, slug, count }) => (
        <Item key={slug}>
          <Link
            href={`/blogs/tag/${slug}`}
            className="relative flex items-center gap-4 border border-dashed border-tag-line-first bg-[light-dark(#fafafa,#0f0f10)] px-2 py-0.5 text-xs font-semibold capitalize leading-[1.8] text-tag-text transition-colors duration-500 hover:text-foreground"
          >
            <span>#{label}</span>
            <span className="text-foreground">{count}</span>
            <March color="var(--muted)" />
          </Link>
        </Item>
      ))}
    </Stagger>
  );
}
