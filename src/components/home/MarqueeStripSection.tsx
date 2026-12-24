import type { CSSProperties } from "react";

const LABELS = [
  "UI/UX Design",
  "Brand Identity",
  "Code Customization",
  "Website Design & Development",
];

export default function MarqueeStripSection() {
  return (
    <section className="relative overflow-hidden bg-surface py-5">
      <div
        className="vv-marquee-track flex w-max text-[24px] leading-[1.2] text-fg-strong"
        style={{ "--vv-marquee-copies": 5 } as CSSProperties}
      >
        {[0, 1, 2, 3, 4].map((copy) => (
          <span
            key={copy}
            aria-hidden={copy > 0 ? true : undefined}
            className="flex shrink-0 items-center whitespace-nowrap"
          >
            {LABELS.map((item) => (
              <span key={item} className="flex items-center">
                {item}
                <span aria-hidden={true} className="mx-[18px] text-fg-subtle">
                  •
                </span>
              </span>
            ))}
          </span>
        ))}
      </div>
      <div
        aria-hidden={true}
        className="pointer-events-none absolute inset-y-0 left-0 w-1/4"
        style={{
          background:
            "linear-gradient(90deg, var(--vv-surface) 6%, transparent 100%)",
        }}
      />
      <div
        aria-hidden={true}
        className="pointer-events-none absolute inset-y-0 right-0 w-1/4"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, var(--vv-surface) 94%)",
        }}
      />
    </section>
  );
}

