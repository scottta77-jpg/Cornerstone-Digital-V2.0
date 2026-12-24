"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export default function AuroraImage({
  src,
  className,
  style,
}: {
  src: string;
  className: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt=""
      className={`${className}${loaded ? " is-loaded" : ""}`}
      style={style}
      loading="lazy"
      decoding="async"
      fetchPriority="low"
      onLoad={() => setLoaded(true)}
    />
  );
}

