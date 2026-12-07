import { cn } from "@/lib/utils";

const bullet = /^(\s*)([-*•]|\d+[.)])\s+(.*)$/;

/**
 * Prompt text as it should read: plain lines stay wrapped paragraphs, list
 * lines get a hanging indent so wrapped bullet text lines up under itself.
 * With `center`, text that has no list in it is centred; lists stay left so
 * the markers keep a straight edge.
 */
export function PromptText({ children, center, className }: { children: string; center?: boolean; className?: string }) {
  const lines = children.trim().split("\n");
  const hasList = lines.some((line) => bullet.test(line));
  return (
    <div className={cn("text-[14px] leading-6", center && !hasList && "text-center", className)}>
      {lines.map((line, i) => {
        const match = line.match(bullet);
        if (!match) {
          return line.trim() === "" ? (
            <div key={i} className="h-3" aria-hidden />
          ) : (
            <p key={i} className="whitespace-pre-wrap">
              {line}
            </p>
          );
        }
        const [, indent, marker, text] = match;
        const level = Math.floor(indent.replace(/\t/g, "  ").length / 2);
        const ordered = /\d/.test(marker);
        return (
          <div key={i} className="flex gap-2.5" style={{ paddingLeft: `${0.5 + level * 1.25}rem` }}>
            <span aria-hidden className={cn("shrink-0 text-muted", ordered ? "min-w-[1.25ch] text-right font-mono text-[12px] leading-6" : "w-[1ch] text-center")}>
              {ordered ? marker : "•"}
            </span>
            <span className="min-w-0 flex-1">{text}</span>
          </div>
        );
      })}
    </div>
  );
}
