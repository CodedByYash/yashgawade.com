import { CodeTabs } from "@/components/blog/code-tabs";
import { Callout } from "@/components/blog/callout";
import { Compare, Details, Flow, RepoCard, Terminal } from "@/components/blog/parts";
import { Prompt } from "@/components/blog/prompt";
import { PromptAnatomy } from "@/components/blog/prompt-anatomy";
import { TraceLog } from "@/components/blog/trace-log";
import { IconBox, IconChip, Tag } from "@/components/chips";
import { Greeting, LiveClock } from "@/components/live";
import { Band, Divider, SectionHeading } from "@/components/panel";
import { Logo } from "@/components/pixel-grid";
import { Wordmark } from "@/components/wordmark";
import { SocialButtons } from "@/components/social-links";
import { ExpandableTags } from "@/components/tag-list";
import { MetaRow, TimelineRail } from "@/components/timeline";
import { socials, profile } from "@/data/profile";
import { DisclosureDemo } from "@/registry/demos";
import type { RegistryItem } from "@/registry/types";

/** Small building blocks used across the site. */
export const componentItems: RegistryItem[] = [
  {
    slug: "tag",
    name: "Tag",
    description: "Text-only dashed chip for skills and technologies.",
    files: ["src/components/chips.tsx"],
    preview: (
      <ul className="flex flex-wrap justify-center gap-2.5">
        <Tag>Next.js</Tag>
        <Tag>TypeScript</Tag>
        <Tag>Motion</Tag>
      </ul>
    ),
  },
  {
    slug: "icon-chip",
    name: "Icon chip",
    description: "Monospace chip with a brand icon, used in the Stack section.",
    files: ["src/components/chips.tsx", "src/components/icon.tsx"],
    preview: (
      <ul className="flex flex-wrap justify-center gap-2.5">
        <IconChip icon="bxl:mongodb">MongoDB</IconChip>
        <IconChip icon="hugeicons:react">React</IconChip>
        <IconChip icon="bxl:prisma-orm">Prisma</IconChip>
      </ul>
    ),
  },
  {
    slug: "icon-box",
    name: "Icon box",
    description: "Small square icon holder that sits beside personal details.",
    files: ["src/components/chips.tsx", "src/components/icon.tsx"],
    preview: (
      <ul className="flex gap-4">
        <li><IconBox icon="hugeicons:code" /></li>
        <li><IconBox icon="hugeicons:location-01" /></li>
        <li><IconBox icon="hugeicons:at" /></li>
        <li><IconBox icon="hugeicons:phone" /></li>
      </ul>
    ),
  },
  {
    slug: "expandable-tags",
    name: "Expandable tags",
    description: "Shows the first few tags and folds the rest behind a “+N more” toggle.",
    files: ["src/components/tag-list.tsx", "src/components/chips.tsx"],
    preview: (
      <ExpandableTags
        limit={4}
        items={["AWS", "ECS", "Fargate", "S3", "RDS", "IOT Core", "Kinesis", "SageMaker"]}
        className="justify-center"
      />
    ),
  },
  {
    slug: "dashed-panel",
    name: "Dashed panel",
    description: "Full-width band with the 780px dashed-rail column that frames every section.",
    files: ["src/components/panel.tsx"],
    preview: (
      <div className="w-full">
        <Band edge="both" columnClassName="px-4 py-6 text-center text-sm text-muted">
          Content sits between the dashed rails.
        </Band>
      </div>
    ),
  },
  {
    slug: "hatched-divider",
    name: "Hatched divider",
    description: "40px diagonal-hatch separator between major sections.",
    files: ["src/components/panel.tsx", "src/app/globals.css"],
    preview: (
      <div className="w-full">
        <Divider />
      </div>
    ),
  },
  {
    slug: "section-heading",
    name: "Section heading",
    description: "Heading band with a bottom rule for “Stack”, “Experience” and friends.",
    files: ["src/components/panel.tsx"],
    preview: (
      <div className="w-full">
        <SectionHeading>Section title</SectionHeading>
      </div>
    ),
  },
  {
    slug: "disclosure",
    name: "Disclosure",
    description: "useDisclosure hook and an animated Collapse with correct ARIA wiring.",
    files: ["src/components/disclosure.tsx"],
    preview: <DisclosureDemo />,
  },
  {
    slug: "timeline-rail",
    name: "Timeline rail",
    description: "Icon box with a curved connector, plus the pipe-separated meta row.",
    files: ["src/components/timeline.tsx"],
    preview: (
      <div className="flex w-full max-w-sm gap-4">
        <div className="h-24 shrink-0">
          <TimelineRail icon="hugeicons:cloud" />
        </div>
        <div className="min-w-0">
          <p className="text-base font-medium leading-[22px]">Cloud Engineer Intern</p>
          <div className="mt-2">
            <MetaRow items={["Internship", "01/02/2026 - 01/05/2026", "3 Months"]} />
          </div>
        </div>
      </div>
    ),
  },
  {
    slug: "pixel-grid",
    name: "Pixel logo and wordmark",
    description: "Pixel art drawn as a single SVG from a bitmap, instead of hundreds of DOM nodes.",
    files: ["src/components/pixel-grid.tsx", "src/components/wordmark.tsx"],
    preview: (
      <div className="flex w-full flex-col items-center gap-5">
        <Logo />
        <Wordmark className="h-auto w-full max-w-72" />
      </div>
    ),
  },
  {
    slug: "social-buttons",
    name: "Social buttons",
    description: "Square dashed icon links; entries without a URL render inert.",
    files: ["src/components/social-links.tsx", "src/data/profile.ts"],
    preview: <SocialButtons items={socials} />,
  },
  {
    slug: "live-clock",
    name: "Greeting and live clock",
    description: "Greets by the visitor’s local time and shows a ticking clock in a fixed time zone.",
    files: ["src/components/live.tsx"],
    preview: (
      <div className="space-y-2 text-center">
        <Greeting />
        <p className="font-mono text-sm">
          <LiveClock timeZone={profile.timeZone} label={profile.timeZoneLabel} />
        </p>
      </div>
    ),
  },
  {
    slug: "callout",
    name: "Callout",
    description: "Highlighted note, tip or warning for blog posts.",
    files: ["src/components/blog/parts.tsx"],
    preview: (
      <div className="w-full max-w-md space-y-3 [&_aside]:mt-0">
        <Callout type="tip">Change one thing at a time so you can tell what helped.</Callout>
        <Callout type="warning">Never commit your API keys.</Callout>
      </div>
    ),
  },
  {
    slug: "prompt",
    name: "Prompt and compare",
    description: "Shows a prompt as a prompt, with a copy button, and a before/after pair for rewrites.",
    files: ["src/components/blog/prompt.tsx", "src/components/blog/parts.tsx"],
    preview: (
      <div className="w-full max-w-lg [&>figure]:mt-0 [&>div]:mt-3">
        <Prompt title="System prompt">{`You are a careful code reviewer.\nReply with one line per issue.`}</Prompt>
        <Compare before="Write something about my project." after="Write a 3-sentence summary of my project for a recruiter." />
      </div>
    ),
  },
  {
    slug: "prompt-anatomy",
    name: "Prompt anatomy",
    description: "A prompt split into tinted, labelled parts (role, task, context, constraints, format) with a copy button.",
    files: ["src/components/blog/prompt-anatomy.tsx"],
    preview: (
      <div className="w-full max-w-lg [&>figure]:mt-0">
        <PromptAnatomy
          parts={[
            { label: "Role", text: "You are a careful code reviewer." },
            { label: "Task", text: "Review the diff below." },
            { label: "Format", text: "One line per issue: file, line, severity." },
          ]}
        />
      </div>
    ),
  },
  {
    slug: "trace-log",
    name: "Trace log",
    description: "An agent run as a colour-coded timeline of model requests, tool results, denials and verification.",
    files: ["src/components/blog/trace-log.tsx"],
    preview: (
      <div className="w-full max-w-lg [&>figure]:mt-0">
        <TraceLog
          events={[
            { step: 1, kind: "model", label: "requests read_file", detail: '{"path":"app.js"}' },
            { step: 1, kind: "tool", label: "read_file ok" },
            { step: 2, kind: "denied", label: "write_file denied", detail: "test file is read-only" },
            { step: 3, kind: "verify", label: "tests passed" },
            { step: 3, kind: "final", label: "verified" },
          ]}
        />
      </div>
    ),
  },
  {
    slug: "terminal-and-flow",
    name: "Terminal and flow",
    description: "Command output block and a small theme-aware flow diagram that wraps on phones.",
    files: ["src/components/blog/parts.tsx"],
    preview: (
      <div className="w-full max-w-lg [&>figure]:mt-0 [&>figure+figure]:mt-4">
        <Terminal title="Setup">{`$ npm install\n$ npm run dev\nready on http://localhost:3000`}</Terminal>
        <Flow steps={["Prompt", "Model", "Tool call", "Result"]} loop="Repeat until done" />
      </div>
    ),
  },
  {
    slug: "code-tabs",
    name: "Code tabs",
    description: "The same example in several languages, with arrow-key tab navigation.",
    files: ["src/components/blog/code-tabs.tsx", "src/components/blog/code-block.tsx"],
    preview: (
      <div className="w-full max-w-lg [&>div]:mt-0">
        <CodeTabs labels={["JSON", "TypeScript"]}>
          <pre className="overflow-x-auto border border-dashed border-chip-line bg-chip p-4 font-mono text-[13px]">{`{ "name": "my-server" }`}</pre>
          <pre className="overflow-x-auto border border-dashed border-chip-line bg-chip p-4 font-mono text-[13px]">{`export const name = "my-server";`}</pre>
        </CodeTabs>
      </div>
    ),
  },
  {
    slug: "repo-card",
    name: "Repo card and details",
    description: "A plain link card for a repository, and a collapsible section for long logs.",
    files: ["src/components/blog/parts.tsx"],
    preview: (
      <div className="w-full max-w-md [&>*]:mt-0 [&>*+*]:mt-3">
        <RepoCard repo="CodedByYash/yashgawade.com" description="This portfolio, with its source." />
        <Details summary="Full session log">Long output goes here, out of the way until opened.</Details>
      </div>
    ),
  },
];
