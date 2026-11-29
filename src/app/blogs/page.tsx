import type { Metadata } from "next";
import { PostList } from "@/components/blog/post-list";
import { TopicChips } from "@/components/blog/topic-chips";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/motion";
import { Band, Divider } from "@/components/panel";
import { getPosts, getTags } from "@/lib/blogs";

const description = "Technical insights and practical guides on AI, software engineering, and emerging technologies.";

export const metadata: Metadata = {
  title: "Blogs",
  description,
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
};

export default async function BlogsPage() {
  const posts = await getPosts();
  const topics = getTags(posts).map(({ tag, slug, posts: tagged }) => ({
    label: tag.trim().replace(/\s+/g, "-"),
    slug,
    count: tagged.length,
  }));

  return (
    <main>
      <Band edge="none" columnClassName="flex flex-col items-start gap-2.5 p-4 sm:p-6">
        <Reveal as="h1" kind="fade" className="text-[28px] font-bold leading-snug sm:text-[32px]">
          Blogs
        </Reveal>
        <Reveal as="p" kind="fade" delay={0.1} className="max-w-[72ch] text-base font-medium leading-6 text-muted">
          {description}
        </Reveal>
        <Reveal as="div" kind="fade" delay={0.2}>
          <a
            href="/feed.xml"
            className="flex items-center gap-2 text-sm text-muted transition-colors duration-500 hover:text-foreground"
          >
            <Icon name="hugeicons:rss" size={20} />
            RSS
          </a>
        </Reveal>
        <TopicChips topics={topics} />
      </Band>
      <Divider />
      <PostList posts={posts} />
    </main>
  );
}
