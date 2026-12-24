import type { CSSProperties } from "react";

export default function RollText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const clean = text.replace(/\s+/g, " ").trim();
  return (
    <span className={className}>
      <span className="sr-only pointer-coarse:not-sr-only">{clean}</span>
      <span className="vv-roll pointer-coarse:hidden" aria-hidden={true}>
        {[...clean].map((ch, idx) => (
          <span
            key={idx}
            className="vv-roll-char"
            style={{ "--i": idx } as CSSProperties}
          >
            <span>{ch}</span>
            <span>{ch}</span>
          </span>
        ))}
      </span>
    </span>
  );
}

