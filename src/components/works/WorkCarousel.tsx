"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export interface WorkShot {
  id: string;
  src: string;
  title?: string;
}

export default function WorkCarousel({
  shots,
  alt,
}: {
  shots: WorkShot[];
  alt: string;
}) {
  const [frameH, setFrameH] = useState(344);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)");
    const update = () => setFrameH(mq.matches ? 210 : 344);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const shotH = frameH - 24 - 2;
  const shotW = Math.round((16 * shotH) / 9);
  const step = shotW + 20;

  const [winW, setWinW] = useState(0);
  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      setWinW(window.innerWidth);
    };
    measure();
    const onResize = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const leftEdge = winW ? winW / 2 - shotW / 2 : 0;
  const leadCount = winW ? Math.ceil((leftEdge + shotW) / step) : 1;
  const baseOffset = -step * leadCount;
  const copies = winW
    ? Math.max(2, Math.ceil((leadCount + Math.ceil(winW / step) + 2) / shots.length))
    : 2;

  const wrapRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let promoted = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          if (!promoted) {
            promoted = true;
            el.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach(
              (img) => {
                img.loading = "eager";
              }
            );
          }
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shots]);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const stepFnRef = useRef<(dir: 1 | -1) => void>(() => {});
  const resetTimerRef = useRef<() => void>(() => {});

  useGSAP(
    () => {
      const track = trackRef.current;
      if (!track || shots.length < 2) return;
      let busy = false;
      gsap.set(track, { x: baseOffset });

      stepFnRef.current = (dir) => {
        if (busy || !trackRef.current) return;
        busy = true;
        const el = trackRef.current;
        if (dir === -1) {
          const last = el.lastElementChild;
          if (last) el.insertBefore(last, el.firstElementChild);
          gsap.set(el, { x: baseOffset - step });
        }
        gsap.to(el, {
          x: dir === 1 ? baseOffset - step : baseOffset,
          duration: 0.9,
          ease: "power3.inOut",
          onComplete: () => {
            if (dir === 1) {
              const first = el.firstElementChild;
              if (first) el.appendChild(first);
              gsap.set(el, { x: baseOffset });
            }
            busy = false;
          },
        });
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      let interval = 0;
      const startAuto = () => {
        window.clearInterval(interval);
        interval = window.setInterval(() => stepFnRef.current(1), 3900);
      };
      resetTimerRef.current = startAuto;
      startAuto();

      return () => {
        window.clearInterval(interval);
        gsap.killTweensOf(track);
      };
    },
    { scope: wrapRef, dependencies: [shots.length, step, baseOffset, copies] }
  );

  const nudge = (dir: 1 | -1) => {
    stepFnRef.current(dir);
    resetTimerRef.current();
  };

  if (!shots.length) return null;

  return (
    <div
      ref={wrapRef}
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden border-y"
      style={{
        height: frameH,
        paddingTop: 12,
        paddingBottom: 12,
        paddingLeft: `calc(50vw - ${Math.round(shotW / 2)}px)`,
        borderColor: "var(--vv-card-rule)",
      }}
    >
      <div
        ref={trackRef}
        className="flex w-max will-change-transform"
        style={{ gap: 20 }}
      >
        {Array.from({ length: copies }, (_, c) => c).map((copy) =>
          shots.map((s) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={`${copy}-${s.id}`}
              src={s.src}
              alt={copy === 0 ? s.title ?? alt : ""}
              aria-hidden={copy >= 1}
              draggable={false}
              width={shotW}
              height={shotH}
              style={{ width: shotW, height: shotH }}
              className="shrink-0 rounded-[4px] object-contain select-none"
              loading="lazy"
              decoding="async"
            />
          ))
        )}
      </div>

      <button
        type="button"
        onClick={() => nudge(-1)}
        aria-label="Previous screenshot"
        className="absolute top-1/2 left-4 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-fg/12 bg-bg/60 text-fg backdrop-blur-[10px] transition-colors hover:bg-bg/85"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>

      <button
        type="button"
        onClick={() => nudge(1)}
        aria-label="Next screenshot"
        className="absolute top-1/2 right-4 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-fg/12 bg-bg/60 text-fg backdrop-blur-[10px] transition-colors hover:bg-bg/85"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}

