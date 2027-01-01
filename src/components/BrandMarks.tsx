const CORNERSTONE_C_PATH =
  "M0 0H54V15.12L41.04 26.19H33.21V14.85H19.17V39.96H33.75L45.09 30.51H54V54H0V0Z";

export function CornerstoneMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 54 54"
      role="img"
      aria-label="Cornerstone Digital"
      fill="currentColor"
    >
      <path d={CORNERSTONE_C_PATH} />
    </svg>
  );
}

export function CornerstoneWordmark({ className }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-current ${className ?? ""}`}
      aria-hidden={true}
    >
      <svg
        className="h-[18px] w-[18px] shrink-0"
        viewBox="0 0 54 54"
        fill="currentColor"
        aria-hidden={true}
        focusable="false"
      >
        <path d={CORNERSTONE_C_PATH} />
      </svg>
      <span className="font-display text-[17px] leading-none font-medium tracking-[-0.03em] whitespace-nowrap">
        Cornerstone
      </span>
    </span>
  );
}

export { CornerstoneMark as VisuvateMark, CornerstoneWordmark as VisuvateWordmark };
