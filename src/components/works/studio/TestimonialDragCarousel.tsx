"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import MarkerText from "./MarkerText";

export interface TestimonialItem {
  quote: string;
  name: string;
  role: string;
  imageSrc: string;
  imageAlt?: string;
  link?: { text: string; href: string };
}

export interface TestimonialCta {
  title: string;
  text: string;
  button: string;
  href: string;
}

export default function TestimonialDragCarousel({
  label,
  title,
  description,
  items,
  cta,
  dragText = "Drag",
}: {
  label: string;
  title: string;
  description: string;
  items: TestimonialItem[];
  cta: TestimonialCta;
  dragText?: string;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    dragFree: true,
    align: "start",
    containScroll: "trimSnaps",
  });
  const [progress, setProgress] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const trackWrapRef = useRef<HTMLDivElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const gridTrackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = gridTrackRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.querySelectorAll<HTMLElement>(".works-reveal-item").forEach((c) => {
            c.dataset.inview = "true";
          });
          io.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [items]);

  useEffect(() => {
    if (!emblaApi) return;
    const sync = () => {
      setProgress(Math.max(0, Math.min(1, emblaApi.scrollProgress())));
      setCanPrev(emblaApi.canScrollPrev());
      setCanNext(emblaApi.canScrollNext());
    };
    sync();
    emblaApi.on("scroll", sync).on("reInit", sync).on("select", sync);
    return () => {
      emblaApi.off("scroll", sync).off("reInit", sync).off("select", sync);
    };
  }, [emblaApi]);

  useEffect(() => {
    const wrap = trackWrapRef.current;
    const badge = cursorRef.current;
    if (
      !wrap ||
      !badge ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let shown = false;
    let rafId = 0;

    const loop = () => {
      cur.x += (target.x - cur.x) * 0.2;
      cur.y += (target.y - cur.y) * 0.2;
      badge.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) translate(-50%, -50%) scale(${
        shown ? 1 : 0.4
      })`;
      rafId = shown ? requestAnimationFrame(loop) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!shown) {
        cur.x = target.x;
        cur.y = target.y;
      }
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      onMove(e);
      shown = true;
      badge.style.opacity = "1";
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(loop);
    };

    const onLeave = () => {
      shown = false;
      badge.style.opacity = "0";
    };

    wrap.addEventListener("pointerenter", onEnter);
    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      wrap.removeEventListener("pointerenter", onEnter);
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section
      aria-label={label}
      className="relative overflow-hidden bg-black py-28 text-white md:py-40"
    >
      <div className="mx-auto mb-12 flex max-w-[70em] flex-col gap-4 px-6 md:mb-16 md:max-w-none md:px-[10vw]">
        <p className="text-xs uppercase tracking-[0.25em] text-white/50">{label}</p>
        <MarkerText
          as="h2"
          className="works-serif works-platinum text-[clamp(3rem,7vw,7rem)] leading-[0.9] tracking-tight"
        >
          {title}
        </MarkerText>
        <p className="max-w-md text-base text-white/60 md:text-lg">{description}</p>
      </div>

      <div
        ref={trackWrapRef}
        className="cursor-grab overflow-hidden active:cursor-grabbing md:cursor-none"
      >
        <div ref={emblaRef}>
          <div
            ref={gridTrackRef}
            className="flex gap-4 pl-6 md:gap-[1vw] md:pl-[10vw] [&>*:last-child]:mr-6 md:[&>*:last-child]:mr-[10vw]"
          >
            {items.map((item, idx) => (
              <article
                key={item.name}
                style={{ transitionDelay: `${idx * 75}ms` }}
                className="works-reveal-item relative flex min-h-[28rem] w-[min(24rem,82vw)] shrink-0 select-none flex-col overflow-hidden rounded-[1.5rem] bg-white/[0.025] bg-[radial-gradient(140%_107%_at_50%_10%,transparent_40%,rgba(255,255,255,0.05)_75%,rgba(255,255,255,0.1)_100%)] p-8 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.075),inset_0_0_5vw_rgba(255,255,255,0.05)] hover:bg-white/[0.05] md:min-h-[max(28vw,24rem)] md:w-[max(26vw,20rem)] md:p-[2.25vw]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-position:center] [background-size:5.2vw_5.2vw] [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent),linear-gradient(to_bottom,transparent,#000_10%,#000_90%,transparent)]"
                />

                <div className="relative z-10 flex h-full flex-col justify-between gap-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-full bg-[#111] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.075)] md:size-[5.5vw]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageSrc}
                        alt={item.imageAlt ?? item.name}
                        draggable={false}
                        loading="eager"
                        decoding="async"
                        className="size-full object-cover grayscale-[0.25]"
                      />
                    </div>
                    {item.link ? (
                      <a
                        href={item.link.href}
                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs text-white/80 transition-colors duration-300 hover:border-white/30 hover:bg-white/10 hover:text-white"
                      >
                        <span>{item.link.text}</span>
                        <svg
                          className="size-3.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7 17 17 7M8 7h9v9" />
                        </svg>
                      </a>
                    ) : null}
                  </div>

                  <p className="works-serif text-[clamp(1.35rem,1.6vw,1.75rem)] leading-[1.15] text-white/90">
                    &ldquo;{item.quote}&rdquo;
                  </p>

                  <div className="flex flex-col gap-0.5 border-t border-white/10 pt-4">
                    <p className="text-sm font-medium text-white">{item.name}</p>
                    <p className="text-sm text-white/50">{item.role}</p>
                  </div>
                </div>
              </article>
            ))}

            <article
              style={{ transitionDelay: `${items.length * 75}ms` }}
              className="works-reveal-item relative flex min-h-[28rem] w-[min(24rem,82vw)] shrink-0 select-none flex-col overflow-hidden rounded-[1.5rem] bg-white/[0.025] bg-[radial-gradient(140%_107%_at_50%_10%,transparent_40%,rgba(255,255,255,0.05)_75%,rgba(255,255,255,0.1)_100%)] p-8 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.075),inset_0_0_5vw_rgba(255,255,255,0.05)] hover:bg-white/[0.05] md:min-h-[max(28vw,24rem)] md:w-[max(26vw,20rem)] md:p-[2.25vw]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-position:center] [background-size:5.2vw_5.2vw] [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent),linear-gradient(to_bottom,transparent,#000_10%,#000_90%,transparent)]"
              />
              <div className="relative z-10 flex h-full flex-col items-center justify-center gap-3 text-center">
                <h3 className="works-serif works-platinum text-[clamp(1.75rem,2.2vw,2.5rem)] leading-[1.05]">
                  {cta.title}
                </h3>
                <p className="text-sm text-white/55">{cta.text}</p>
                <Link
                  href={cta.href}
                  className="mt-4 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition-transform duration-300 hover:scale-[1.04]"
                >
                  {cta.button}
                </Link>
              </div>
            </article>
          </div>
        </div>
      </div>

      <div className="mt-10 flex items-center justify-between gap-8 px-6 md:px-[10vw]">
        <div className="h-px w-full max-w-xs overflow-hidden bg-white/15">
          <div
            className="h-full origin-left bg-white"
            style={{ transform: `scaleX(${Math.max(progress, 0.04)})` }}
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Previous testimonial"
            onClick={() => emblaApi?.scrollPrev()}
            disabled={!canPrev}
            className="flex size-11 items-center justify-center rounded-full border border-white/15 text-white transition-[background-color,opacity] duration-300 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6 6-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next testimonial"
            onClick={() => emblaApi?.scrollNext()}
            disabled={!canNext}
            className="flex size-11 items-center justify-center rounded-full border border-white/15 text-white transition-[background-color,opacity] duration-300 hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6 6 6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={cursorRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-50 flex size-20 items-center justify-center rounded-full bg-white/90 text-xs font-medium uppercase tracking-[0.2em] text-black opacity-0 backdrop-blur-sm transition-opacity duration-300"
      >
        {dragText}
      </div>
    </section>
  );
}

