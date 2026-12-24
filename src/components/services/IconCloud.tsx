"use client";

import { useEffect, useRef } from "react";

export function IconCloud({
  images,
  size = 210,
}: {
  images: string[];
  size?: number;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const n = images.length;
    const points = Array.from({ length: n }, (_, idx) => {
      const y = 1 - (idx / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = 2.39996323 * idx;
      return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
    });

    const loadedImgs = images.map((src) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = src;
      return img;
    });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const radius = 0.38 * size;
    let angle = 0;
    let raf = 0;
    let visible = true;
    const reducedStopAt = performance.now() + 2500;

    const render = () => {
      ctx.clearRect(0, 0, size, size);
      if (!reduced) angle += 0.0035;
      const tilt = 0.25 * Math.sin(0.6 * angle);
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);

      points
        .map((p, i) => {
          const rx = p.x * ca + p.z * sa;
          const rz = -p.x * sa + p.z * ca;
          return {
            i,
            x: rx,
            y: p.y * ct - rz * st,
            z: p.y * st + rz * ct,
          };
        })
        .sort((a, b) => a.z - b.z)
        .forEach((p) => {
          const img = loadedImgs[p.i];
          if (!img.complete || !img.naturalWidth) return;
          const depth = (p.z + 1) / 2;
          const dim = 11 + 12 * depth;
          ctx.globalAlpha = 0.22 + 0.78 * depth;
          ctx.drawImage(
            img,
            size / 2 + p.x * radius - dim / 2,
            size / 2 + p.y * radius - dim / 2,
            dim,
            dim
          );
        });

      ctx.globalAlpha = 1;
      if (visible && (!reduced || performance.now() < reducedStopAt)) {
        raf = requestAnimationFrame(render);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      const prev = visible;
      visible = entry.isIntersecting;
      if (visible && !prev) raf = requestAnimationFrame(render);
      if (!visible) cancelAnimationFrame(raf);
    });
    io.observe(canvas);
    raf = requestAnimationFrame(render);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [images, size]);

  return (
    <canvas
      ref={ref}
      style={{ width: size, height: size }}
      aria-hidden={true}
    />
  );
}

