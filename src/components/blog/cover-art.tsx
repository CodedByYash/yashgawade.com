"use client";

import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type TargetAndTransition,
  type Variants,
} from "motion/react";
import { ease } from "@/lib/motion";

/**
 * Cover art for a post card: a small illustration that says what the post is
 * about, drawn on a field of dots (the same dot-matrix look as the logo and
 * the footer wordmark). Everything is monochrome, so it works in both themes.
 *
 * The illustration draws itself in when the card scrolls into view. Hovering
 * the card (the card passes its "hover" variant down) sets it moving: packets
 * flow, a magnifier sweeps, checks redraw. A shine crosses the cover, and the
 * dots light up under the cursor.
 *
 * Give a post a real `cover` image in its front matter to use that instead.
 */

export type ArtName = "prompt" | "guardrails" | "mcp" | "harness" | "reverse" | "hello";

const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
const tone = {
  fg: "currentColor",
  soft: "color-mix(in srgb, currentColor 42%, transparent)",
  faint: "color-mix(in srgb, currentColor 20%, transparent)",
  paper: "var(--background)",
} as const;
type Tone = keyof typeof tone;

type Kind = "draw" | "pop" | "fade" | "grow";

/** Entrance (hidden to show) plus an optional hover state. Delays stay short because they also apply when hover ends. */
function v(kind: Kind, delay = 0, hover?: TargetAndTransition): Variants {
  const transition = { duration: 0.6, ease, delay: 0.1 + delay };
  const hidden = {
    draw: { pathLength: 0, opacity: 0 },
    pop: { opacity: 0, scale: 0.7 },
    grow: { opacity: 0, scaleX: 0 },
    fade: { opacity: 0 },
  }[kind];
  const show = {
    draw: { pathLength: 1, opacity: 1 },
    pop: { opacity: 1, scale: 1 },
    grow: { opacity: 1, scaleX: 1 },
    fade: { opacity: 1 },
  }[kind];
  return { hidden, show: { ...show, transition }, ...(hover ? { hover } : {}) };
}

const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: "linear" as const });

const centered = { transformBox: "fill-box", transformOrigin: "center" } as const;

function P({
  d,
  variants,
  stroke = "fg",
  fill,
  w = 2,
  origin,
}: {
  d: string;
  variants?: Variants;
  stroke?: Tone;
  fill?: Tone;
  w?: number;
  origin?: string;
}) {
  return (
    <motion.path
      d={d}
      variants={variants}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ ...centered, ...(origin ? { transformOrigin: origin } : {}), stroke: tone[stroke], fill: fill ? tone[fill] : "none" }}
    />
  );
}

function R({
  x,
  y,
  w,
  h,
  rx = 0,
  variants,
  stroke = "fg",
  fill,
  sw = 2,
  origin,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  rx?: number;
  variants?: Variants;
  stroke?: Tone | "none";
  fill?: Tone;
  sw?: number;
  origin?: string;
}) {
  return (
    <motion.rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={rx}
      variants={variants}
      strokeWidth={sw}
      style={{
        ...centered,
        ...(origin ? { transformOrigin: origin } : {}),
        stroke: stroke === "none" ? "none" : tone[stroke],
        fill: fill ? tone[fill] : "none",
      }}
    />
  );
}

function C({
  cx,
  cy,
  r,
  variants,
  stroke = "fg",
  fill,
  sw = 2,
  dash,
}: {
  cx: number;
  cy: number;
  r: number;
  variants?: Variants;
  stroke?: Tone | "none";
  fill?: Tone;
  sw?: number;
  dash?: string;
}) {
  return (
    <motion.circle
      cx={cx}
      cy={cy}
      r={r}
      variants={variants}
      strokeWidth={sw}
      strokeDasharray={dash}
      style={{ ...centered, stroke: stroke === "none" ? "none" : tone[stroke], fill: fill ? tone[fill] : "none" }}
    />
  );
}

function T({
  x,
  y,
  children,
  size = 12,
  anchor = "start",
  bold,
  color = "fg",
  variants,
}: {
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  anchor?: "start" | "middle";
  bold?: boolean;
  color?: Tone;
  variants?: Variants;
}) {
  return (
    <motion.text
      x={x}
      y={y}
      fontSize={size}
      fontFamily={MONO}
      fontWeight={bold ? 700 : 500}
      textAnchor={anchor}
      variants={variants}
      style={{ fill: tone[color] }}
    >
      {children}
    </motion.text>
  );
}

function G({ children, variants, origin }: { children: React.ReactNode; variants?: Variants; origin?: string }) {
  return (
    <motion.g variants={variants} style={{ ...centered, ...(origin ? { transformOrigin: origin } : {}) }}>
      {children}
    </motion.g>
  );
}

/* ------------------------------------------------------------------ */
/* Scenes (each is drawn on a 320 x 250 canvas)                        */
/* ------------------------------------------------------------------ */

/** Part 1: a prompt goes in, a clear answer comes out. */
function PromptScene() {
  const bars = [150, 190, 120, 170];
  return (
    <>
      <R x={34} y={32} w={252} h={90} rx={10} fill="paper" variants={v("pop")} />
      <P
        d="M262 42 L265.5 50.5 L274 54 L265.5 57.5 L262 66 L258.5 57.5 L250 54 L258.5 50.5 Z"
        fill="fg"
        w={1}
        variants={v("pop", 0.3, { rotate: 90, scale: 1.3, transition: { duration: 0.7, ease } })}
      />
      {bars.map((width, i) => (
        <R
          key={i}
          x={48}
          y={50 + i * 16}
          w={width}
          h={6}
          rx={3}
          stroke="none"
          fill="soft"
          origin="0% 50%"
          variants={v("grow", 0.15 + i * 0.08, { scaleX: [0, 1], transition: { duration: 0.6, ease, delay: i * 0.12 } })}
        />
      ))}
      <R x={34} y={146} w={206} h={48} rx={24} fill="paper" variants={v("pop", 0.1)} />
      <T x={54} y={175} size={13} variants={v("fade", 0.2)}>
        Explain recursion
      </T>
      <R
        x={178}
        y={163}
        w={2}
        h={18}
        stroke="none"
        fill="fg"
        variants={v("fade", 0.3, { opacity: [1, 0, 1], transition: { duration: 0.9, repeat: Infinity, ease: "linear" } })}
      />
      <C cx={262} cy={170} r={20} fill="fg" stroke="none" variants={v("pop", 0.25, { scale: [1, 1.15, 1], transition: { duration: 0.9, repeat: Infinity, ease } })} />
      <P d="M262 180 V160 M253 169 L262 160 L271 169" stroke="paper" w={2.5} variants={v("draw", 0.4)} />
    </>
  );
}

/** Part 2: prompts that hold up: checked, guarded, tested. */
function GuardrailsScene() {
  const rows = [96, 118, 140];
  const flow = (delay: number) => ({ x: [0, 28], opacity: [1, 1, 0], transition: loop(0.9, delay) });
  return (
    <>
      <R x={20} y={74} w={76} h={102} rx={8} fill="paper" variants={v("pop")} />
      {[92, 106, 120].map((y, i) => (
        <R key={y} x={32} y={y} w={[46, 52, 36][i]} h={6} rx={3} stroke="none" fill="soft" variants={v("fade", 0.1 + i * 0.05)} />
      ))}
      <T x={58} y={162} size={9} anchor="middle" color="soft" variants={v("fade", 0.2)}>
        prompt
      </T>

      <R x={224} y={74} w={76} h={102} rx={8} fill="paper" variants={v("pop", 0.1)} />
      {rows.map((y, i) => (
        <G key={y} variants={v("fade", 0.2 + i * 0.05)}>
          <R x={254} y={y - 3} w={34} h={6} rx={3} stroke="none" fill="soft" />
          <P
            d={`M236 ${y} L241 ${y + 5} L248 ${y - 5}`}
            w={2.5}
            variants={{ hidden: {}, show: {}, hover: { pathLength: [0, 1], transition: { duration: 0.5, ease, delay: i * 0.25 } } }}
          />
        </G>
      ))}
      <T x={262} y={162} size={9} anchor="middle" color="soft" variants={v("fade", 0.3)}>
        output
      </T>

      <P d="M100 125 H128 M122 119 L128 125 L122 131" stroke="soft" variants={v("draw", 0.1)} />
      <P d="M192 125 H220 M214 119 L220 125 L214 131" stroke="soft" variants={v("draw", 0.2)} />
      <C cx={102} cy={125} r={4} fill="fg" stroke="none" variants={v("fade", 0.3, flow(0))} />
      <C cx={194} cy={125} r={4} fill="fg" stroke="none" variants={v("fade", 0.3, flow(0.3))} />

      <G variants={v("pop", 0.15, { scale: [1, 1.1, 1], transition: { duration: 1.1, repeat: Infinity, ease } })}>
        <P d="M160 90 L190 101 V127 C190 145 176 157 160 163 C144 157 130 145 130 127 V101 Z" fill="paper" />
        <P d="M148 126 L157 135 L173 117" w={3} variants={{ hidden: {}, show: {}, hover: { pathLength: [0, 1], transition: { duration: 0.6, ease, repeat: Infinity, repeatDelay: 0.6 } } }} />
      </G>

      {[130, 160, 190].map((x, i) => (
        <G key={x} variants={v("pop", 0.25 + i * 0.05)}>
          <R x={x - 12} y={188} w={24} h={24} rx={6} fill="paper" />
          <P
            d={`M${x - 6} 200 L${x - 1} 205 L${x + 6} 195`}
            w={2.2}
            variants={{ hidden: {}, show: {}, hover: { pathLength: [0, 1], transition: { duration: 0.4, ease, delay: 0.2 + i * 0.25 } } }}
          />
        </G>
      ))}
      <T x={160} y={232} size={9} anchor="middle" color="soft" variants={v("fade", 0.4)}>
        evals
      </T>
    </>
  );
}

/** Part 3: one protocol between an AI and its tools. */
function McpScene() {
  const packet = (xs: number[], ys: number[], delay: number) => ({
    x: xs,
    y: ys,
    opacity: [1, 1, 0],
    transition: loop(1.1, delay),
  });
  const glow = (delay: number) => ({ scale: [1, 1.08, 1], transition: { duration: 0.9, repeat: Infinity, delay, ease } });
  return (
    <>
      <G variants={v("pop")}>
        <R x={20} y={95} w={78} h={60} rx={12} fill="paper" />
        <T x={59} y={133} size={20} anchor="middle" bold>
          AI
        </T>
      </G>
      <R x={98} y={118} w={12} h={14} stroke="none" fill="fg" variants={v("pop", 0.1)} />
      <P d="M110 125 H138" variants={v("draw", 0.15)} />
      <G variants={v("pop", 0.1, { scale: [1, 1.12, 1], transition: { duration: 1, repeat: Infinity, ease } })}>
        <C cx={160} cy={125} r={22} fill="paper" />
        <T x={160} y={129} size={11} anchor="middle" bold>
          MCP
        </T>
      </G>

      <P d="M182 125 H234" stroke="soft" variants={v("draw", 0.2)} />
      <P d="M178 112 C200 90 205 52 234 52" stroke="soft" variants={v("draw", 0.25)} />
      <P d="M178 138 C200 160 205 198 234 198" stroke="soft" variants={v("draw", 0.3)} />
      <C cx={182} cy={125} r={4} fill="fg" stroke="none" variants={v("fade", 0.4, packet([0, 26, 52], [0, 0, 0], 0))} />
      <C cx={178} cy={112} r={4} fill="fg" stroke="none" variants={v("fade", 0.4, packet([0, 25, 56], [0, -38, -60], 0.35))} />
      <C cx={178} cy={138} r={4} fill="fg" stroke="none" variants={v("fade", 0.4, packet([0, 25, 56], [0, 38, 60], 0.7))} />

      <G variants={v("pop", 0.3, glow(0))}>
        <R x={234} y={24} w={56} h={56} rx={8} fill="paper" />
        <ellipse cx={262} cy={38} rx={13} ry={5} strokeWidth={2} style={{ fill: "none", stroke: tone.fg }} />
        <P d="M249 38 V54 M275 38 V54 M249 46 C249 53 275 53 275 46 M249 54 C249 61 275 61 275 54" />
        <T x={262} y={75} size={8} anchor="middle" color="soft">
          db
        </T>
      </G>
      <G variants={v("pop", 0.35, glow(0.3))}>
        <R x={234} y={97} w={56} h={56} rx={8} fill="paper" />
        <R x={248} y={109} w={28} h={26} rx={4} />
        <P d="M248 117 H276 M255 106 V112 M269 106 V112 M256 125 H258 M262 125 H264 M268 125 H270" />
        <T x={262} y={148} size={8} anchor="middle" color="soft">
          calendar
        </T>
      </G>
      <G variants={v("pop", 0.4, glow(0.6))}>
        <R x={234} y={170} w={56} h={56} rx={8} fill="paper" />
        <T x={262} y={201} size={20} anchor="middle" bold>
          {"{ }"}
        </T>
        <T x={262} y={221} size={8} anchor="middle" color="soft">
          api
        </T>
      </G>
    </>
  );
}

/** Part 4: the system around the model that makes an agent work. */
function HarnessScene() {
  const blink = { scaleY: [1, 0.1, 1], transition: { duration: 1.4, repeat: Infinity, times: [0, 0.08, 0.16], repeatDelay: 0.8 } };
  return (
    <>
      <G
        variants={{
          hidden: { opacity: 0, rotate: -40 },
          show: { opacity: 1, rotate: 0, transition: { duration: 0.8, ease, delay: 0.15 } },
          hover: { rotate: 360, transition: { duration: 12, repeat: Infinity, ease: "linear" } },
        }}
      >
        <C cx={160} cy={125} r={84} stroke="soft" sw={1.5} dash="3 6" />
        {/* tools */}
        <C cx={160} cy={41} r={17} fill="paper" />
        <P d="M155 31 V37 M165 31 V37 M151 37 H169 V43 C169 48 165 51 160 51 C155 51 151 48 151 43 Z" w={1.8} />
        {/* memory */}
        <C cx={244} cy={125} r={17} fill="paper" />
        <R x={235} y={114} w={18} h={5} rx={2} sw={1.8} />
        <R x={235} y={122} w={18} h={5} rx={2} sw={1.8} />
        <R x={235} y={130} w={18} h={5} rx={2} sw={1.8} />
        {/* guardrails */}
        <C cx={160} cy={209} r={17} fill="paper" />
        <P d="M160 199 L169 202 V210 C169 215 165 219 160 221 C155 219 151 215 151 210 V202 Z" w={1.8} />
        {/* evals */}
        <C cx={76} cy={125} r={17} fill="paper" />
        <P d="M67 125 L74 132 L86 118" w={2.2} />
      </G>
      <G variants={v("pop", 0.1, { scale: [1, 1.06, 1], transition: { duration: 1.2, repeat: Infinity, ease } })}>
        <P d="M160 95 V84" />
        <C cx={160} cy={80} r={4} fill="fg" stroke="none" />
        <R x={128} y={95} w={64} h={60} rx={12} fill="paper" />
        <motion.circle cx={148} cy={122} r={4} variants={{ hidden: {}, show: {}, hover: blink }} style={{ ...centered, fill: tone.fg }} />
        <motion.circle cx={172} cy={122} r={4} variants={{ hidden: {}, show: {}, hover: blink }} style={{ ...centered, fill: tone.fg }} />
        <P d="M150 139 H170" />
      </G>
    </>
  );
}

/** Part 5: look inside a piece of software you did not write. */
function ReverseScene() {
  const teeth = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const [x0, y0, x1, y1] = [13 * Math.cos(a), 13 * Math.sin(a), 19 * Math.cos(a), 19 * Math.sin(a)];
    return `M${(200 + x0).toFixed(1)} ${(134 + y0).toFixed(1)} L${(200 + x1).toFixed(1)} ${(134 + y1).toFixed(1)}`;
  }).join(" ");
  const code = [90, 120, 70, 110, 60, 100, 80];
  return (
    <>
      <R x={36} y={38} w={248} h={172} rx={10} fill="paper" variants={v("pop")} />
      <P d="M36 64 H284" stroke="soft" variants={v("draw", 0.1)} />
      {[52, 64, 76].map((x) => (
        <C key={x} cx={x} cy={51} r={3} stroke="none" fill="soft" variants={v("pop", 0.15)} />
      ))}
      {[80, 94, 108, 122].map((y, i) => (
        <R key={y} x={50} y={y} w={46} h={6} rx={3} stroke="none" fill="faint" origin="0% 50%" variants={v("grow", 0.15 + i * 0.04)} />
      ))}
      {code.map((width, i) => (
        <R key={i} x={112} y={78 + i * 17} w={width} h={6} rx={3} stroke="none" fill="faint" origin="0% 50%" variants={v("grow", 0.2 + i * 0.04)} />
      ))}
      <G
        variants={{
          hidden: { opacity: 0, scale: 0.8 },
          show: { opacity: 1, scale: 1, transition: { duration: 0.6, ease, delay: 0.4 } },
          hover: { x: [0, -76, -30, 0], y: [0, 6, -34, 0], transition: { duration: 4.5, repeat: Infinity, ease: "easeInOut" } },
        }}
      >
        <C cx={200} cy={140} r={44} fill="paper" sw={3} />
        <G variants={{ hidden: {}, show: {}, hover: { rotate: 360, transition: loop(5) } }}>
          <C cx={200} cy={134} r={13} />
          <C cx={200} cy={134} r={5} />
          <P d={teeth} w={3} />
        </G>
        <T x={200} y={170} size={11} anchor="middle" bold>
          {"</>"}
        </T>
        <P d="M232 172 L256 196" w={7} />
      </G>
    </>
  );
}

/** The first post: hello, world. */
function HelloScene() {
  return (
    <>
      <R x={30} y={40} w={260} h={132} rx={10} fill="paper" variants={v("pop")} />
      <P d="M30 66 H290" stroke="soft" variants={v("draw", 0.1)} />
      {[46, 58, 70].map((x) => (
        <C key={x} cx={x} cy={53} r={3} stroke="none" fill="soft" variants={v("pop", 0.15)} />
      ))}
      <T x={46} y={92} size={12} variants={v("fade", 0.2)}>
        {'$ print("Hello, world")'}
      </T>
      <T x={46} y={116} size={12} color="soft" variants={v("fade", 0.3, { opacity: [0, 1], transition: { duration: 0.4, delay: 0.2 } })}>
        Hello, world
      </T>
      <T x={46} y={146} size={12} variants={v("fade", 0.35)}>
        $
      </T>
      <R
        x={58}
        y={134}
        w={8}
        h={15}
        stroke="none"
        fill="fg"
        variants={v("fade", 0.4, { opacity: [1, 0, 1], transition: { duration: 0.9, repeat: Infinity, ease: "linear" } })}
      />
      <T x={30} y={206} size={10} color="soft" variants={v("fade", 0.4)}>
        hello-world.mdx
      </T>
      <P d="M190 220 H290" stroke="soft" variants={v("draw", 0.3)} />
      <G variants={v("pop", 0.35, { rotate: [-5, 5, -5], scale: [1, 1.1, 1], transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" } })} origin="50% 100%">
        <P d="M250 220 V190" />
        <P d="M250 200 C240 200 235 194 235 186 C243 186 250 190 250 200 Z" fill="paper" />
        <P d="M250 194 C260 194 267 188 267 180 C258 180 250 185 250 194 Z" fill="paper" />
      </G>
    </>
  );
}

const scenes: Record<ArtName, () => React.JSX.Element> = {
  prompt: PromptScene,
  guardrails: GuardrailsScene,
  mcp: McpScene,
  harness: HarnessScene,
  reverse: ReverseScene,
  hello: HelloScene,
};

function pickArt(slug: string): ArtName {
  if (slug.includes("fundamentals")) return "prompt";
  if (slug.includes("advanced")) return "guardrails";
  if (slug.includes("mcp")) return "mcp";
  if (slug.includes("harness")) return "harness";
  if (slug.includes("reverse") || slug.includes("rea")) return "reverse";
  return "hello";
}

const CELL = 10;

const shine: Variants = {
  hidden: { x: "-130%" },
  show: { x: "-130%", transition: { duration: 0 } },
  hover: { x: ["-130%", "130%"], transition: { duration: 1.1, ease } },
};

export function CoverArt({ slug, art, cover, alt }: { slug: string; art?: ArtName; cover?: string; alt: string }) {
  const reduce = useReducedMotion();
  const px = useMotionValue(-300);
  const py = useMotionValue(-300);
  const sx = useSpring(px, { stiffness: 220, damping: 28 });
  const sy = useSpring(py, { stiffness: 220, damping: 28 });
  const lit = useMotionTemplate`radial-gradient(130px circle at ${sx}px ${sy}px, #000 0%, transparent 100%)`;

  if (cover) {
    return <Image src={cover} alt={alt} fill sizes="(min-width: 640px) 357px, 100vw" className="object-cover" />;
  }

  const Scene = scenes[art ?? pickArt(slug)];
  const dots = (alpha: number, size: number) =>
    `radial-gradient(color-mix(in srgb, var(--foreground) ${alpha}%, transparent) ${size}px, transparent ${size + 0.7}px)`;

  return (
    <div
      className="absolute inset-0"
      onPointerMove={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        px.set(event.clientX - box.left);
        py.set(event.clientY - box.top);
      }}
      onPointerLeave={() => {
        px.set(-300);
        py.set(-300);
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ backgroundImage: dots(16, 1), backgroundSize: `${CELL}px ${CELL}px`, backgroundPosition: `${CELL / 2}px ${CELL / 2}px` }}
      />
      {!reduce && (
        <motion.div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage: dots(70, 1.6),
            backgroundSize: `${CELL}px ${CELL}px`,
            backgroundPosition: `${CELL / 2}px ${CELL / 2}px`,
            maskImage: lit,
            WebkitMaskImage: lit,
          }}
        />
      )}
      <svg
        role="img"
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        viewBox="0 0 320 250"
        preserveAspectRatio="xMidYMid meet"
        className="absolute inset-0 size-full text-foreground"
      >
        <Scene />
      </svg>
      {!reduce && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: "linear-gradient(105deg, transparent 35%, var(--shine) 50%, transparent 65%)" }}
          variants={shine}
        />
      )}
    </div>
  );
}
