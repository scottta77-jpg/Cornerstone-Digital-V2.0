"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import createGlobe from "cobe";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface TestimonialItem {
  id: string;
  name: string;
  role?: string | null;
  company?: string | null;
  quote: string;
  rating?: number | null;
  avatar?: string | null;
  avatarKind?: string | null;
}

export interface StatItem {
  value: number;
  suffix?: string;
  label: string;
}

const DARK_GLOBE = {
  dark: 1,
  diffuse: 0.55,
  mapBrightness: 4.6,
  baseColor: [0.32, 0.34, 0.38] as [number, number, number],
  glowColor: [0.09, 0.11, 0.15] as [number, number, number],
  markerColor: [0, 0.6, 1] as [number, number, number],
};

const LIGHT_GLOBE = {
  dark: 0,
  diffuse: 0.45,
  mapBrightness: 1.3,
  baseColor: [0.74, 0.75, 0.79] as [number, number, number],
  glowColor: [1, 1, 1] as [number, number, number],
  markerColor: [0, 0.6, 1] as [number, number, number],
};

function GlobeCanvas({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const [isLight, setIsLight] = useState(false);
  useEffect(() => {
    const read = () =>
      setIsLight(document.documentElement.getAttribute("data-theme") === "light");
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => mo.disconnect();
  }, []);

  const dragStartRef = useRef<number | null>(null);
  const dragDeltaRef = useRef(0);
  const dragOffsetRef = useRef(0);
  const visibleRef = useRef(false);
  const [mounted, setMounted] = useState(false);
  const themeCfgRef = useRef(DARK_GLOBE);

  useEffect(() => {
    themeCfgRef.current = isLight ? LIGHT_GLOBE : DARK_GLOBE;
  }, [isLight]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      visibleRef.current = true;
      setMounted(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) setMounted(true);
      },
      { rootMargin: "100% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!mounted || !canvas) return;
    let width = canvas.offsetWidth;
    const onResize = () => {
      if (canvasRef.current) width = canvasRef.current.offsetWidth;
    };
    window.addEventListener("resize", onResize);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const globe = createGlobe(canvas, {
      devicePixelRatio: 2,
      width: 2 * width,
      height: 2 * width,
      phi: 0,
      theta: 0.28,
      mapSamples: 16000,
      ...themeCfgRef.current,
    });

    let phi = 0;
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (visibleRef.current) {
        if (dragStartRef.current === null && !reduced) {
          phi += 0.0032;
        }
        globe.update({
          phi: phi + dragOffsetRef.current,
          width: 2 * width,
          height: 2 * width,
          ...themeCfgRef.current,
        });
      }
    };
    if (reduced) {
      globe.update({
        phi,
        width: 2 * width,
        height: 2 * width,
        ...themeCfgRef.current,
      });
    }
    raf = requestAnimationFrame(loop);
    const fadeRaf = requestAnimationFrame(() => {
      if (canvasRef.current) canvasRef.current.style.opacity = "1";
    });

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(fadeRaf);
      window.removeEventListener("resize", onResize);
      globe.destroy();
      try {
        const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {}
    };
  }, [mounted]);

  const setGrab = (x: number | null) => {
    dragStartRef.current = x;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = x === null ? "grab" : "grabbing";
    }
  };
  const onDrag = (clientX: number) => {
    if (dragStartRef.current !== null) {
      dragDeltaRef.current = clientX - dragStartRef.current;
      dragOffsetRef.current = dragDeltaRef.current / 200;
    }
  };

  return (
    <div
      ref={wrapRef}
      className={`absolute inset-0 mx-auto aspect-square w-full ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden={true}
        className="size-full cursor-grab opacity-0 transition-opacity duration-700 [contain:layout_paint_size]"
        onPointerDown={(e) => setGrab(e.clientX - dragDeltaRef.current)}
        onPointerUp={() => setGrab(null)}
        onPointerOut={() => setGrab(null)}
        onMouseMove={(e) => onDrag(e.clientX)}
        onTouchMove={(e) => e.touches[0] && onDrag(e.touches[0].clientX)}
      />
    </div>
  );
}

function Stars({ filled }: { filled: number }) {
  return (
    <div aria-hidden={true} className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={`size-[17px] ${i <= filled ? "text-amber" : "text-fg-subtle"}`}
          fill="currentColor"
        >
          <path d="M12 2.6l2.6 5.9 6.4.6-4.8 4.3 1.4 6.3-5.6-3.3-5.6 3.3 1.4-6.3L3 9.1l6.4-.6L12 2.6Z" />
        </svg>
      ))}
    </div>
  );
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return (parts[0]?.[0] ?? "").toUpperCase();
}

function QuoteMarks({ className = "" }: { className?: string }) {
  const path =
    "M18 4v10c0 7.7-4.6 12.9-11.4 14.9L5 25.6c3.6-1.3 5.8-3.7 6.4-6.6H6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4h12Z";
  return (
    <svg viewBox="0 0 44 32" className={className} fill="currentColor" aria-hidden={true}>
      <path d={path} />
      <path d={path} transform="translate(24 0)" />
    </svg>
  );
}

const CHEVRON_LEFT = (
  <svg
    viewBox="0 0 24 24"
    className="size-[18px]"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden={true}
  >
    <path d="M15 6l-6 6 6 6" />
  </svg>
);

function CardSheen() {
  return (
    <>
      <span
        aria-hidden={true}
        className="pointer-events-none absolute top-0 left-1/2 h-px w-[420px] max-w-[80%] -translate-x-1/2"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, var(--vv-card-line) 50%, transparent 100%)",
        }}
      />
      <span
        aria-hidden={true}
        className="pointer-events-none absolute inset-0 rounded-[12px]"
        style={{
          background:
            "radial-gradient(58% 46% at 50% 0%, color-mix(in srgb, var(--vv-card-lift) 62%, transparent) 0%, color-mix(in srgb, var(--vv-card-lift-mid) 62%, transparent) 45%, transparent 78%)",
        }}
      />
    </>
  );
}

const GLASS_CARD_CLS =
  "relative overflow-hidden rounded-[12px] border backdrop-blur-[12px]";
const GLASS_CARD_STYLE = {
  background: "color-mix(in srgb, var(--vv-bg) 42%, transparent)",
  borderColor: "var(--vv-card-border)",
};

export default function TestimonialsSection({
  items,
  stats,
}: {
  items: TestimonialItem[];
  stats: StatItem[];
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let handle = 0;
    const arm = () => {
      const done = () => setReady(true);
      handle =
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(done, { timeout: 3000 })
          : window.setTimeout(done, 200);
    };
    if (document.readyState === "complete") {
      arm();
    } else {
      window.addEventListener("load", arm, { once: true });
    }
    return () => {
      window.removeEventListener("load", arm);
      if (handle) {
        if (typeof window.cancelIdleCallback === "function") {
          window.cancelIdleCallback(handle);
        } else {
          window.clearTimeout(handle);
        }
      }
    };
  }, []);

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const goTo = useCallback(
    (idx: number) => setActive(((idx % items.length) + items.length) % items.length),
    [items.length]
  );

  useEffect(() => {
    if (
      paused ||
      items.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setTimeout(() => goTo(active + 1), 7000);
    return () => window.clearTimeout(timer);
  }, [active, paused, items.length, goTo]);

  useGSAP(
    () => {
      if (!ready || !items.length) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".vv-quote-stage", {
          opacity: 0,
          y: 26,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 76%",
            once: true,
          },
        });
        gsap.utils.toArray<HTMLElement>(".vv-stat-value").forEach((el) => {
          const val = Number(el.dataset.value ?? 0);
          if (!Number.isFinite(val) || val === 0) return;
          const obj = { n: 0 };
          gsap.to(obj, {
            n: val,
            duration: 1.5,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = String(Math.round(obj.n));
            },
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 76%",
              once: true,
            },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [ready, items.length] }
  );

  if (!items.length) return null;
  const pad = (n: number) => String(n + 1).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      aria-labelledby="testimonials-heading"
      data-scroll-theme="base"
      className="relative isolate z-10 overflow-hidden bg-bg py-[clamp(80px,9vw,120px)]"
    >
      <div
        aria-hidden={true}
        className="pointer-events-none absolute inset-0 -z-10 grid place-items-center"
        style={{
          maskImage:
            "radial-gradient(62% 62% at 50% 42%, #000 42%, rgba(0,0,0,0.55) 70%, transparent 96%)",
          WebkitMaskImage:
            "radial-gradient(62% 62% at 50% 42%, #000 42%, rgba(0,0,0,0.55) 70%, transparent 96%)",
        }}
      >
        <div className="relative -mt-[clamp(44px,5.5vw,92px)] aspect-square w-[min(980px,130vw)] opacity-[0.72]">
          <GlobeCanvas />
        </div>
      </div>

      <div className="mx-auto max-w-[1380px] px-6 md:px-8">
        <h2
          id="testimonials-heading"
          className="text-center font-display text-[clamp(46px,9vw,132px)] leading-[1] font-medium tracking-[-0.05em]"
        >
          Testimonials
        </h2>

        <div
          className="vv-quote-stage relative mt-7 md:mt-[clamp(-44px,-3vw,-18px)]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <div className="mx-auto grid max-w-[1120px] gap-4 lg:grid-cols-12">
            {stats.length ? (
              <div
                className={`${GLASS_CARD_CLS} order-2 flex flex-col justify-between gap-8 p-8 lg:order-1 lg:col-span-4 lg:gap-10 lg:p-10`}
                style={GLASS_CARD_STYLE}
              >
                <CardSheen />
                {stats.map((s) => (
                  <div key={s.label} className="relative">
                    <div className="flex items-start font-display text-[clamp(40px,4.4vw,60px)] leading-[0.9] font-medium tracking-[-0.045em]">
                      <span
                        className="vv-stat-value tabular-nums"
                        data-value={s.value}
                      >
                        {s.value}
                      </span>
                      {s.suffix ? (
                        <span className="ml-0.5 text-[0.46em] leading-[1.5] text-blue-500">
                          {s.suffix}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-2 text-body-s text-fg-muted">
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
            ) : null}

            <div
              className={`${GLASS_CARD_CLS} order-1 flex flex-col p-8 lg:order-2 lg:col-span-8 lg:p-11 ${
                stats.length ? "" : "lg:col-span-12"
              }`}
              style={GLASS_CARD_STYLE}
            >
              <CardSheen />
              <div className="relative flex items-center justify-between gap-6">
                <div>
                  <p className="text-body-s tracking-[0.06em] text-fg-muted tabular-nums">
                    <span className="text-fg" aria-live="polite">
                      {pad(active)}
                    </span>{" "}
                    <span aria-hidden={true}>/ {pad(items.length - 1)}</span>
                    <span className="sr-only">of {items.length}</span>
                  </p>
                  <span
                    aria-hidden={true}
                    className="mt-2.5 block h-px w-14"
                    style={{ background: "var(--vv-card-rule)" }}
                  />
                </div>
                <QuoteMarks className="h-[clamp(20px,2.2vw,28px)] w-auto shrink-0 text-fg opacity-30" />
              </div>

              <div className="relative mt-8 grid min-h-[clamp(210px,20vw,268px)] grid-cols-1">
                {items.map((item, idx) => {
                  const isCurrent = idx === active;
                  return (
                    <figure
                      key={item.id}
                      style={{ gridArea: "1 / 1" }}
                      inert={!isCurrent}
                      aria-hidden={!isCurrent}
                      className={`flex h-full flex-col transition-opacity duration-500 ease-brand ${
                        isCurrent
                          ? "opacity-100"
                          : "pointer-events-none opacity-0"
                      }`}
                    >
                      {item.rating ? (
                        <div className="flex items-center gap-2.5">
                          <Stars filled={item.rating} />
                          <span className="sr-only">
                            {item.rating} out of 5
                          </span>
                        </div>
                      ) : null}
                      <blockquote
                        className={`mt-auto font-display text-[clamp(18px,1.7vw,25px)] leading-[1.4] font-medium tracking-[-0.02em] text-fg ${
                          item.rating ? "pt-6" : ""
                        }`}
                      >
                        “{item.quote}”
                      </blockquote>
                      <figcaption className="mt-7 flex items-center gap-3.5 sm:pr-24">
                        {item.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.avatar}
                            alt=""
                            width={48}
                            height={48}
                            loading="lazy"
                            decoding="async"
                            className={`size-12 shrink-0 rounded-full ${
                              item.avatarKind === "logo"
                                ? "bg-surface object-contain"
                                : "bg-surface-strong object-cover"
                            }`}
                          />
                        ) : (
                          <span
                            aria-hidden={true}
                            className="grid size-12 shrink-0 place-items-center rounded-full border border-line bg-surface font-display text-[15px] font-medium tracking-[0.02em] text-fg-muted"
                          >
                            {getInitials(item.name)}
                          </span>
                        )}
                        <span className="min-w-0">
                          <span className="block truncate text-[15px] font-medium tracking-[0.02em] text-fg uppercase">
                            {item.name}
                          </span>
                          {item.role || item.company ? (
                            <span className="block text-body-s text-fg-muted sm:truncate">
                              {[item.role, item.company]
                                .filter(Boolean)
                                .join(", ")}
                            </span>
                          ) : null}
                        </span>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>

              {items.length > 1 ? (
                <div className="mt-6 flex items-center justify-end gap-2 sm:absolute sm:right-8 sm:bottom-8 sm:mt-0 lg:right-11 lg:bottom-11">
                  <button
                    type="button"
                    onClick={() => goTo(active - 1)}
                    aria-label="Previous testimonial"
                    className="grid size-10 place-items-center rounded-full border border-line text-fg-muted transition-colors hover:bg-surface hover:text-fg"
                  >
                    {CHEVRON_LEFT}
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(active + 1)}
                    aria-label="Next testimonial"
                    className="grid size-10 place-items-center rounded-full border border-line text-fg-muted transition-colors hover:bg-surface hover:text-fg"
                  >
                    <span className="rotate-180">{CHEVRON_LEFT}</span>
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

