"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import RevealGroup from "@/components/RevealGroup";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// 1. Discovery First: scroll-scrubbed macOS browser strip
const BROWSER_SHOTS = ["agency", "lumora", "watches", "greenearth", "guardianvets"];
const TRAFFIC_LIGHTS = ["#ff5f57", "#febc2e", "#28c840"];

function BrowserStrip() {
  const trackRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          trackRef.current,
          { x: 210 },
          {
            x: -210,
            ease: "none",
            scrollTrigger: {
              trigger: trackRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      });
      return () => mm.revert();
    },
    { scope: trackRef }
  );

  return (
    <div
      aria-hidden={true}
      className="pointer-events-none absolute top-[168px] left-[-150px] origin-top-left scale-[0.5] lg:top-[219px] lg:left-[-472px] lg:scale-100"
    >
      <div
        ref={trackRef}
        className="flex will-change-transform"
        style={{ gap: 20 }}
      >
        {BROWSER_SHOTS.map((name) => (
          <div
            key={name}
            className="shrink-0 overflow-hidden rounded-[7px] bg-black"
            style={{
              width: 524,
              height: 524,
              boxShadow: "0 6px 12px 6px rgba(0, 0, 0, 0.1)",
            }}
          >
            <div
              className="flex items-center gap-[5px] pl-[10px]"
              style={{ height: 18 }}
            >
              {TRAFFIC_LIGHTS.map((c) => (
                <span
                  key={c}
                  className="size-[7px] rounded-full"
                  style={{ background: c }}
                />
              ))}
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/approach/${name}.jpg`}
              alt=""
              width={524}
              height={506}
              loading="lazy"
              decoding="async"
              className="block w-full object-cover object-top"
              style={{ height: 506 }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// 2. Conversion-Driven: 3D scroll-tilting laptop with hover-sliding dashboard
const LAPTOP_FRAME = { left: -9, top: 201, width: 719 };
const LAPTOP_SCREEN = { left: 67, top: 28, width: 604, height: 371 };

function LaptopStage() {
  const scopeRef = useRef<HTMLDivElement | null>(null);
  const lidRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          lidRef.current,
          { rotateX: -19 },
          {
            rotateX: 0,
            ease: "none",
            scrollTrigger: {
              trigger: scopeRef.current,
              start: "top bottom",
              end: "top 60%",
              scrub: 0.5,
            },
          }
        );
      });
      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  return (
    <div
      ref={scopeRef}
      className="group/laptop pointer-events-none absolute inset-0"
    >
      <div
        className="absolute"
        style={{ ...LAPTOP_FRAME, height: 421, perspective: "900px" }}
      >
        <div
          ref={lidRef}
          className="absolute inset-0 will-change-transform"
          style={{ transformOrigin: "50% 100%" }}
        >
          <div className="absolute overflow-hidden" style={LAPTOP_SCREEN}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/approach/dashboard.webp"
              alt=""
              className="absolute top-0 max-w-none transition-transform duration-500 ease-brand group-hover/laptop:translate-x-(--vv-reveal)"
              style={
                {
                  left: -95,
                  width: 700,
                  "--vv-reveal": "100px",
                } as CSSProperties
              }
              loading="lazy"
              decoding="async"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/approach/rail.webp"
              alt=""
              className="absolute top-[1px] left-0"
              style={{ width: 43400 / 1278 }}
              loading="lazy"
              decoding="async"
            />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/approach/laptop-lid.webp"
            alt=""
            className="absolute inset-0 h-full w-full"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/approach/laptop-base.webp"
        alt=""
        className="absolute max-w-none"
        style={{
          left: LAPTOP_FRAME.left,
          top: LAPTOP_FRAME.top + 421,
          width: LAPTOP_FRAME.width,
          height: 29,
        }}
        loading="lazy"
        decoding="async"
      />
      <span
        aria-hidden={true}
        className="pointer-events-auto absolute"
        style={{ ...LAPTOP_FRAME, height: 450 }}
      />
    </div>
  );
}

// 3. Pixel-Perfect Development: Framer canvas + Alex & Gangu collaborator cursors
const PANEL_RECT = { left: 36, top: 201, width: 685, height: 450 };
const INNER_W = PANEL_RECT.width - 14;
const INNER_H = (529 * INNER_W) / 780;
const SCALE = INNER_W / 780;
const ACTIVE_SITE = "site-c";
const CANVAS_SITES = [
  { src: "site-a", x: -73, y: 80, w: 200 },
  { src: "site-b", x: 150, y: 80, w: 200 },
  { src: "site-c", x: 374, y: 82, w: 196 },
  { src: "site-d", x: 595, y: 80, w: 200 },
];
const CURSORS = [
  { name: "Alex", x: 124, y: 262, ax: 79, ay: 238, size: 20, float: 0, entry: false, followY: true },
  { name: "Gangu", x: 607, y: 338, ax: 567, ay: 319, size: 18, float: 23, entry: true, followY: false },
];
const TAN20 = Math.tan((20 * Math.PI) / 180);

function entryOffset(xPos: number) {
  const dx = PANEL_RECT.left + PANEL_RECT.width + 28 - xPos;
  return { x: dx, y: dx * TAN20 };
}

function CursorPointer({ id, size }: { id: string; size: number }) {
  return (
    <svg
      width={size}
      height={(273 * size) / 249}
      viewBox="0 0 249 273"
      fill="none"
      aria-hidden={true}
    >
      <defs>
        <linearGradient
          id={id}
          x1="202.877"
          y1="443.036"
          x2="-130.791"
          y2="313.847"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset=".023" stopColor="#A6DBFF" />
          <stop offset=".481" stopColor="#33ADFF" />
          <stop offset="1" stopColor="#0099FF" />
        </linearGradient>
      </defs>
      <path
        d="m1.81 20.046 39.667 238.391c2.237 13.443 19.18 18.114 27.99 7.717l57.9-68.335a30 30 0 0 1 14.345-9.364l94.457-28.064c13.362-3.97 15.611-21.939 3.639-29.079L25.788 3.678C14.086-3.3-.427 6.607 1.81 20.046Z"
        fill={`url(#${id})`}
        stroke="#fff"
        strokeWidth="2"
      />
    </svg>
  );
}

function CollaboratorCanvas() {
  const scopeRef = useRef<HTMLDivElement | null>(null);
  const panRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const moveX = gsap.quickTo(panRef.current, "x", {
          duration: 0.9,
          ease: "power3.out",
        });
        const moveY = gsap.quickTo("[data-vv-follow-y]", "y", {
          duration: 0.9,
          ease: "power3.out",
        });
        const onMove = (e: PointerEvent) => {
          moveX((e.clientX / window.innerWidth - 0.5) * 100);
          moveY((e.clientY / window.innerHeight - 0.5) * 50);
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => window.removeEventListener("pointermove", onMove);
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const span = () =>
          window.innerHeight + (scopeRef.current?.offsetHeight ?? 0);
        gsap.from("[data-vv-cursor]", {
          x: (_i, el: HTMLElement) => Number(el.dataset.entryX),
          y: (_i, el: HTMLElement) => Number(el.dataset.entryY),
          ease: "none",
          scrollTrigger: {
            trigger: scopeRef.current,
            start: () => `top bottom-=${0.1 * span()}`,
            end: () => `top bottom-=${0.5 * span()}`,
            invalidateOnRefresh: true,
            scrub: 0.6,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  return (
    <div ref={scopeRef} className="pointer-events-none absolute inset-0">
      <div
        className="absolute overflow-hidden border border-white/10 bg-white/[0.02] backdrop-blur-[4px]"
        style={{
          ...PANEL_RECT,
          borderRadius: "13.5px 13.5px 0 0",
          boxShadow: "0 0 56px 9px rgba(0, 0, 0, 0.2)",
        }}
      >
        <div
          className="absolute overflow-hidden bg-black"
          style={{
            left: 7,
            top: 7,
            width: INNER_W,
            height: INNER_H,
            borderRadius: 6.5,
          }}
        >
          <div ref={panRef} className="absolute inset-0 will-change-transform">
            {CANVAS_SITES.map((s) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={s.src}
                src={`/approach/${s.src}.webp`}
                alt=""
                className={`absolute max-w-none ${
                  s.src === ACTIVE_SITE ? "outline-[1.5px] outline-blue-500" : ""
                }`}
                style={{
                  left: s.x * SCALE,
                  top: s.y * SCALE,
                  width: s.w * SCALE,
                }}
                loading="lazy"
                decoding="async"
              />
            ))}
            {CANVAS_SITES.filter((s) => s.src === ACTIVE_SITE).map((s) => (
              <div
                key={`${s.src}-label`}
                className="absolute flex items-center bg-[#161618]"
                style={{
                  left: s.x * SCALE,
                  top: (s.y - 8 - 18) * SCALE,
                  width: s.w * SCALE,
                  height: 18 * SCALE,
                  borderRadius: 4 * SCALE,
                  paddingLeft: 4 * SCALE,
                }}
              >
                <span
                  className="grid shrink-0 place-items-center bg-[#2f2f33]"
                  style={{
                    width: 8 * SCALE,
                    height: 8 * SCALE,
                    borderRadius: 2.5 * SCALE,
                  }}
                >
                  <svg
                    viewBox="0 0 10 10"
                    className="size-full"
                    fill="#fff"
                    aria-hidden={true}
                  >
                    <path d="M4 3.1 6.9 5 4 6.9z" />
                  </svg>
                </span>
                <span
                  className="font-text text-white"
                  style={{
                    marginLeft: 3 * SCALE,
                    fontSize: 8 * SCALE,
                    lineHeight: 1,
                  }}
                >
                  Desktop
                </span>
              </div>
            ))}
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/approach/panel.webp"
          alt=""
          className="vv-panel-chrome absolute max-w-none"
          style={{ left: 7, top: 7, width: INNER_W, borderRadius: 6.5 }}
          loading="lazy"
          decoding="async"
        />
      </div>

      {CURSORS.map((c) => {
        const ent = entryOffset(PANEL_RECT.left + 7 + c.ax * SCALE);
        return (
          <div
            key={c.name}
            {...(c.followY ? { "data-vv-follow-y": true } : {})}
            {...(c.entry
              ? {
                  "data-vv-cursor": true,
                  "data-entry-x": ent.x,
                  "data-entry-y": ent.y,
                }
              : {})}
            className="absolute inset-0"
          >
            <div
              className={`absolute inset-0 ${c.float ? "vv-breathe" : ""}`}
              style={
                c.float
                  ? ({
                      "--vv-breathe-distance": `${c.float}px`,
                      animationDuration: "6s",
                    } as CSSProperties)
                  : undefined
              }
            >
              <span
                className="absolute"
                style={{
                  left: PANEL_RECT.left + 7 + c.ax * SCALE,
                  top: PANEL_RECT.top + 7 + c.ay * SCALE,
                }}
              >
                <CursorPointer id={`vv-ptr-${c.name}`} size={c.size} />
              </span>
              <span
                className="absolute rounded-full bg-blue-500 px-[18px] py-[7px] text-[12px] leading-[14px] font-normal text-white"
                style={{
                  left: PANEL_RECT.left + 7 + c.x * SCALE - 18,
                  top: PANEL_RECT.top + 7 + c.y * SCALE - 7,
                }}
              >
                {c.name}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// 4. Future-Ready: live synchronized analog watch
const WATCH_HANDS = [
  { src: "hand-hour", cls: "vv-hand-hour" },
  { src: "hand-minute", cls: "vv-hand-minute" },
  { src: "hand-second", cls: "vv-hand-second" },
];

function LiveWatch() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const now = new Date();
    const sec = now.getSeconds() + now.getMilliseconds() / 1000;
    const min = 60 * now.getMinutes() + sec;
    const hr = 3600 * now.getHours() + min;
    const offsets = [hr, min, sec];
    WATCH_HANDS.forEach((h, idx) => {
      const node = el.querySelector<HTMLElement>(`[data-hand="${h.src}"]`);
      if (node) node.style.animationDelay = `${-offsets[idx]}s`;
    });
  }, []);

  return (
    <div
      ref={ref}
      className="pointer-events-none relative aspect-[382/300] w-full shrink-0"
    >
      <div className="absolute inset-0 flex items-center justify-center px-8 pb-[18px]">
        <div className="relative h-full aspect-[540/392] shrink-0">
          <div aria-hidden={true} className="vv-watch-dial absolute inset-0" />
          {WATCH_HANDS.map((h) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={h.src}
              data-hand={h.src}
              src={`/approach/${h.src}.webp`}
              alt=""
              className={`absolute inset-0 h-full w-full max-w-none object-contain ${h.cls}`}
              loading="lazy"
              decoding="async"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const CMS_ROWS = [
  {
    title: "Shoal Shopify Theme Documentation",
    date: "27 October 2026",
    thumb: "/_next/image?url=%2Fmedia%2Fa20fa3e26b4b45798d95456b859fb423.png&w=256&q=80",
  },
  {
    title: "Dais Shopify Theme Documentation",
    date: "26 October 2026",
    thumb: "/_next/image?url=%2Fmedia%2F8041675bee0183b9769b88e23f63c656.png&w=256&q=80",
  },
  {
    title: "Smart Theme Switch ~ Framer Component",
    date: "10 July 2026",
    thumb: "/_next/image?url=%2Fmedia%2Ffa82d0ba7b07aeb6f52d002c58a4b803.png&w=256&q=80",
  },
  {
    title: "StyleSync ~ Import Styles",
    date: "27 June 2026",
    thumb: "/_next/image?url=%2Fmedia%2F24256474797948598af6e055ef03431e.jpg&w=256&q=80",
  },
  {
    title: "Advanced CMS Slideshow for Framer",
    date: "31 May 2026",
    thumb: "/_next/image?url=%2Fmedia%2F9eef896b4ea5097e3d83cc8d531e4056.jpg&w=256&q=80",
  },
  {
    title: "Smart Animated Counters in Wix Studio",
    date: "10 January 2026",
    thumb: "/_next/image?url=%2Fmedia%2F3990486d63ac121ae76e45c695fb18ca.jpg&w=256&q=80",
  },
  {
    title: "How to Add Smooth Scroll in a Wix Website",
    date: "1 February 2025",
    thumb: "/_next/image?url=%2Fmedia%2F78ab2a87ac838db6bd9c1b6d891a8b6e.jpg&w=256&q=80",
  },
];

export default function ApproachSection() {
  return (
    <section id="approach" className="bg-bg py-[clamp(80px,9vw,135px)]">
      <div className="mx-auto max-w-[1380px] px-6 md:px-8">
        <RevealGroup>
          <h2
            data-reveal={true}
            className="font-display text-[clamp(38px,4.6vw,64px)] leading-[1] font-medium tracking-h1"
          >
            Our Approach
          </h2>
        </RevealGroup>

        <div className="mt-10 flex flex-col gap-5">
          {/* Row 1 */}
          <RevealGroup>
            <div className="grid gap-5 min-[751px]:grid-cols-[775fr_540fr] lg:h-[593px]">
              <article
                data-reveal={true}
                className="relative isolate min-h-[353px] overflow-hidden rounded-[12px] border border-fg/20 bg-card lg:min-h-0"
              >
                <div className="relative z-10 px-5 py-8 lg:px-9 lg:pt-[45px] lg:pb-0">
                  <h3 className="font-display text-[clamp(24px,2.6vw,36px)] leading-[1.1] font-medium tracking-h2">
                    Discovery First
                  </h3>
                  <p className="mt-2 text-[12px] leading-[1.6] text-fg-muted lg:mt-3 lg:text-lead">
                    <span>We begin by </span>
                    <span className="text-fg">defining clear goals, </span>
                    <span>
                      understanding your audience, and aligning with your brand
                      voice to set a strong foundation.
                    </span>
                  </p>
                </div>
                <BrowserStrip />
              </article>

              <article
                data-reveal={true}
                className="relative isolate min-h-[391px] overflow-hidden rounded-[12px] border border-fg/20 bg-card lg:min-h-0"
              >
                <div
                  aria-hidden={true}
                  className="vv-art-mobile absolute inset-0 -z-10"
                />
                <div className="relative z-10 px-5 py-8 lg:px-9 lg:pt-[45px] lg:pb-0">
                  <h3 className="font-display text-[clamp(24px,2.6vw,36px)] leading-[1.1] font-medium tracking-h2 text-white">
                    Mobile-First Design
                  </h3>
                  <p className="mt-2 text-[12px] leading-[1.6] text-white/70 lg:mt-3 lg:text-lead">
                    <span>Every layout is designed for </span>
                    <span className="text-white">
                      seamless mobile-first experiences,{" "}
                    </span>
                    <span>ensuring performance across all devices.</span>
                  </p>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt=""
                  className="vv-breathe pointer-events-none absolute top-[131px] left-[45.3%] w-[50%] lg:top-[170px]"
                  decoding="async"
                  loading="lazy"
                  src="/approach/phone-a.webp"
                  style={
                    {
                      "--vv-breathe-distance": "10px",
                      animationDuration: "5s",
                    } as CSSProperties
                  }
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  alt=""
                  className="vv-breathe pointer-events-none absolute top-[142px] left-[5%] w-[52.6%] lg:top-[214px]"
                  decoding="async"
                  loading="lazy"
                  src="/approach/phone-b.webp"
                  style={
                    {
                      "--vv-breathe-distance": "15px",
                      animationDuration: "6s",
                    } as CSSProperties
                  }
                />
              </article>
            </div>
          </RevealGroup>

          {/* Row 2 */}
          <RevealGroup>
            <div className="grid gap-5 min-[751px]:grid-cols-[540fr_775fr] lg:h-[650px]">
              <article
                data-reveal={true}
                className="relative isolate min-h-[398px] overflow-hidden rounded-[12px] border border-fg/20 bg-card lg:min-h-0"
              >
                <div
                  aria-hidden={true}
                  className="vv-art-conversion absolute inset-0 -z-10"
                />
                <div className="relative z-10 px-5 py-8 lg:px-9 lg:pt-[45px] lg:pb-0">
                  <h3 className="font-display text-[clamp(24px,2.6vw,36px)] leading-[1.1] font-medium tracking-h2">
                    Conversion-Driven
                  </h3>
                  <p className="mt-2 text-[12px] leading-[1.6] text-fg-muted lg:mt-3 lg:text-lead">
                    <span>
                      Websites built with strategy, designed to engage audiences,
                      and crafted to turn{" "}
                    </span>
                    <span className="text-fg">visitors into customers.</span>
                  </p>
                </div>
                <div className="absolute inset-0 origin-top-left translate-x-[24px] translate-y-[18px] scale-[0.584] lg:translate-x-0 lg:translate-y-0 lg:scale-100">
                  <LaptopStage />
                </div>
              </article>

              <article
                data-reveal={true}
                className="relative isolate min-h-[399px] overflow-hidden rounded-[12px] border border-fg/20 bg-card lg:min-h-0"
              >
                <div
                  aria-hidden={true}
                  className="vv-art-pixel absolute inset-0 -z-10"
                />
                <div className="relative z-10 px-5 py-8 lg:px-9 lg:pt-[45px] lg:pb-0">
                  <h3 className="font-display text-[clamp(24px,2.6vw,36px)] leading-[1.1] font-medium tracking-h2">
                    Pixel-Perfect Development
                  </h3>
                  <p className="mt-2 text-[12px] leading-[1.6] text-fg-muted lg:mt-3 lg:text-lead">
                    <span>Designed and developed with </span>
                    <span className="text-fg">pixel-perfect precision</span>
                    <span>, delivering high performance and easy updates.</span>
                  </p>
                </div>
                <div className="absolute inset-0 origin-top-left -translate-x-[4px] scale-[0.68] lg:translate-x-0 lg:scale-100">
                  <CollaboratorCanvas />
                </div>
              </article>
            </div>
          </RevealGroup>

          {/* Row 3 */}
          <RevealGroup>
            <div className="grid gap-5 min-[751px]:grid-cols-[775fr_540fr] lg:h-[560px]">
              <article
                data-reveal={true}
                className="relative isolate min-h-[430px] overflow-hidden rounded-[12px] border border-fg/20 bg-card lg:min-h-0"
              >
                <div
                  aria-hidden={true}
                  className="vv-art-cms absolute inset-0 -z-10"
                />
                <div className="relative z-10 px-5 py-8 lg:px-9 lg:pt-[45px] lg:pb-0">
                  <h3 className="font-display text-[clamp(24px,2.6vw,36px)] leading-[1.1] font-medium tracking-h2 text-white">
                    Seamless CMS Launch
                  </h3>
                  <p className="mt-2 text-[12px] leading-[1.6] text-white/70 lg:mt-3 lg:text-lead">
                    <span>
                      Launched seamlessly with a powerful CMS, allowing you to{" "}
                    </span>
                    <span className="text-white">
                      update and manage your website{" "}
                    </span>
                    <span>content effortlessly after going live.</span>
                  </p>
                </div>
                <div
                  aria-hidden={true}
                  className="absolute top-[156px] right-0 left-5 overflow-hidden rounded-tl-[12px] border-t border-l border-line bg-bg pt-4 pl-4 lg:top-[201px] lg:left-9"
                >
                  <div className="grid grid-cols-[1fr_100px_46px] gap-3 px-4 py-[10px] text-[10px] leading-[1.4] text-fg-subtle lg:grid-cols-[1fr_150px_110px] lg:gap-4 lg:px-6 lg:py-4 lg:text-body-s">
                    <span>Title</span>
                    <span>Date</span>
                    <span>Image</span>
                  </div>
                  {CMS_ROWS.map((row) => (
                    <div
                      key={row.title}
                      className="grid grid-cols-[1fr_100px_46px] items-center gap-3 border-t border-line px-4 py-[7px] text-[10px] leading-[1.4] text-fg-strong lg:grid-cols-[1fr_150px_110px] lg:gap-4 lg:px-6 lg:py-[15px] lg:text-body-s"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <svg
                          className="size-4 shrink-0 text-fg-subtle"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M6.5 2h6.67a1 1 0 0 1 .7.29l5.34 5.32a1 1 0 0 1 .29.71V20a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7.25 2.42v2.9a.6.6 0 0 0 .6.6h2.9l-3.5-3.5Z" />
                        </svg>
                        <span className="truncate">{row.title}</span>
                      </span>
                      <span className="text-fg-muted whitespace-nowrap">
                        {row.date}
                      </span>
                      <span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          alt=""
                          className="h-[22px] w-[36px] rounded-[3px] object-cover lg:h-[35px] lg:w-[59px]"
                          decoding="async"
                          loading="lazy"
                          src={row.thumb}
                        />
                      </span>
                    </div>
                  ))}
                </div>
              </article>

              <article
                data-reveal={true}
                className="relative isolate flex flex-col overflow-hidden rounded-[12px] border border-fg/20 bg-card min-[751px]:min-h-[520px] lg:min-h-0"
              >
                <div
                  aria-hidden={true}
                  className="absolute inset-0 -z-10"
                  style={{ background: "var(--vv-future-wash)" }}
                />
                <div className="relative z-10 px-5 py-8 lg:px-9 lg:pt-[45px] lg:pb-0">
                  <h3 className="font-display text-[clamp(24px,2.6vw,36px)] leading-[1.1] font-medium tracking-h2">
                    Future-Ready
                  </h3>
                  <p className="mt-2 text-[12px] leading-[1.6] text-fg-muted lg:mt-3 lg:text-lead">
                    <span>Websites designed to be </span>
                    <span className="text-fg">scalable and future-ready, </span>
                    <span>adapting as your business grows.</span>
                  </p>
                </div>
                <div className="flex min-h-0 flex-1 items-center">
                  <LiveWatch />
                </div>
              </article>
            </div>
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}

