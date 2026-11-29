import { PostCard } from "@/components/blog/post-card";
import { TagLinks } from "@/components/blog/post-links";
import { Stagger } from "@/components/motion";
import { Band } from "@/components/panel";
import { formatDate, type Post } from "@/lib/blogs";

/** Two-column grid of post cards (one column on phones). */
export function PostList({ posts }: { posts: Post[] }) {
  return (
    <Band edge="none" columnClassName="p-4 sm:p-[25px]">
      {posts.length === 0 ? (
        <p className="px-4 py-12 text-center text-sm text-muted">No posts yet. Check back soon.</p>
      ) : (
        <Stagger speed="slow" className="grid gap-4 sm:grid-cols-2">
          {posts.map(({ slug, meta, minutes }) => (
            <PostCard
              key={slug}
              slug={slug}
              title={meta.title}
              date={meta.date}
              dateLabel={formatDate(meta.date)}
              minutes={minutes}
              cover={meta.cover}
              art={meta.art}
              draft={meta.draft}
            >
              <TagLinks tags={meta.tags} tagClassName="border-tag-line-first" className="gap-2" />
            </PostCard>
          ))}
        </Stagger>
      )}
    </Band>
  );
}
