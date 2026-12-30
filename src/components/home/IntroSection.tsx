"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import RollText from "@/components/RollText";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const CARD_WIDTH = 1072 / 3;
const ROWS = [
  [
    "84a40757",
    "e9076ff8",
    "9f6f6a01",
    "ff048242",
    "f3ec6156",
    "a295b880",
    "36e5a4f3",
    "da002a67",
  ],
  [
    "f3ec6156",
    "da002a67",
    "23b28990",
    "2a53921c",
    "36e5a4f3",
    "84a40757",
    "816a7ff2",
    "3e3d732f",
  ],
  [
    "a295b880",
    "5fa548c7",
    "f5b3fbda",
    "36e5a4f3",
    "816a7ff2",
    "3e3d732f",
    "f3ec6156",
    "ff048242",
    "e9076ff8",
    "76447a89",
  ],
];

const TRACK_CONFIGS: { offset: number | "center"; travel: number; cards: number }[] =
  [
    { offset: 365, travel: -40, cards: 10 },
    { offset: 150, travel: 50, cards: 10 },
    { offset: "center", travel: -200, cards: 9 },
  ];

const mixBg = (pct: number) => `color-mix(in srgb, var(--vv-bg) ${pct}%, transparent)`;
const stopAt = (t: number) => (74 + 26 * t).toFixed(1);
const TOP_VIGNETTE = `radial-gradient(120% 96% at 50% 0%, transparent 74%, ${mixBg(
  8
)} ${stopAt(0.25)}%, ${mixBg(28)} ${stopAt(0.5)}%, ${mixBg(62)} ${stopAt(
  0.72
)}%, ${mixBg(88)} ${stopAt(0.88)}%, var(--vv-bg) 100%)`;

const SPOT_MOBILE = `radial-gradient(430px circle at calc(50vw + var(--fx, 225px) - 50px) calc(var(--fy, 240px) - 40px), ${mixBg(
  90
)} 0%, ${mixBg(84)} 30%, ${mixBg(56)} 56%, ${mixBg(26)} 76%, ${mixBg(
  8
)} 90%, transparent 100%)`;

const SPOT_DESKTOP = `radial-gradient(700px circle at calc(50vw + var(--fx, 225px) - 50px) calc(var(--fy, 240px) - 40px), var(--vv-bg) 0%, var(--vv-bg) 41%, ${mixBg(
  72
)} 58%, ${mixBg(38)} 74%, ${mixBg(12)} 88%, transparent 100%)`;

export default function IntroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const copy = copyRef.current;
    if (!frame || !copy) return;
    const update = () => {
      const fr = frame.getBoundingClientRect();
      const cr = copy.getBoundingClientRect();
      frame.style.setProperty("--fx", `${cr.left + cr.width / 2 - fr.left}px`);
      frame.style.setProperty("--fy", `${cr.top + cr.height / 2 - fr.top}px`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(frame);
    ro.observe(copy);
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".intro-track").forEach((track, idx) => {
          const travel = TRACK_CONFIGS[idx].travel;
          gsap.fromTo(
            track,
            { x: -travel / 2 },
            {
              x: travel / 2,
              ease: "none",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            }
          );
        });

        gsap.set("#intro-heading", { autoAlpha: 0 });
        let split: SplitText | null = null;
        document.fonts.ready.then(() => {
          split = SplitText.create("#intro-heading", {
            type: "words,chars",
            aria: "auto",
            tag: "span",
          });
          document
            .querySelector("#intro-heading")
            ?.setAttribute(
              "aria-label",
              "Design that speaks. Delivery that converts."
            );
          gsap.set("#intro-heading", { autoAlpha: 1 });
          gsap.from(split.chars, {
            opacity: 0,
            yPercent: 45,
            filter: "blur(7px)",
            duration: 0.7,
            stagger: 0.017,
            ease: "power2.out",
            clearProps: "filter",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 70%",
              once: true,
            },
            onComplete: () => split?.revert(),
          });
        });

        gsap.from(".intro-copy > :not(#intro-heading)", {
          opacity: 0,
          y: 18,
          duration: 0.7,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
            once: true,
          },
        });

        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="intro-heading"
      className="relative isolate z-10 bg-bg pt-[clamp(80px,9vw,120px)]"
      style={{ boxShadow: "var(--vv-section-shadow)" }}
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-8">
        <div ref={frameRef} className="relative" style={{ height: 820 }}>
          <div className="absolute inset-0 flex flex-col" style={{ gap: 8 }}>
            {TRACK_CONFIGS.map((cfg, rowIdx) => (
              <div
                key={rowIdx}
                className="flex min-h-0 flex-1"
                style={
                  cfg.offset === "center"
                    ? {
                        marginLeft: `calc((100% - ${
                          cfg.cards * CARD_WIDTH + (cfg.cards - 1) * 8
                        }px) / 2)`,
                      }
                    : { paddingLeft: cfg.offset }
                }
              >
                <div
                  className="intro-track flex h-full w-max shrink-0 will-change-transform"
                  style={{ gap: 8 }}
                >
                  {Array.from({ length: cfg.cards }, (_, i) => {
                    const id = ROWS[rowIdx][i % ROWS[rowIdx].length];
                    return (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={i}
                        src={`/intro/${id}.webp`}
                        alt=""
                        width={720}
                        height={540}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-auto shrink-0 rounded-md bg-surface-strong object-cover"
                        style={{ aspectRatio: "4 / 3" }}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div
            aria-hidden={true}
            className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-screen -translate-x-1/2"
            style={{ background: TOP_VIGNETTE }}
          />
          <div
            aria-hidden={true}
            className="pointer-events-none absolute top-0 bottom-0 left-[-50vw] right-[-50vw] hidden md:block"
            style={{ background: SPOT_DESKTOP }}
          />
          <div
            aria-hidden={true}
            className="pointer-events-none absolute top-0 bottom-0 left-[-50vw] right-[-50vw] md:hidden"
            style={{ background: SPOT_MOBILE }}
          />

          <div className="pointer-events-none absolute inset-0 flex items-start pt-[120px]">
            <div ref={copyRef} className="intro-copy pointer-events-auto">
              <h2
                id="intro-heading"
                className="font-display text-h3 leading-[1.1] font-medium tracking-h3 md:whitespace-nowrap"
              >
                Design that speaks.
                <br />
                Delivery that converts.
              </h2>
              <p className="mt-2.5 max-w-[450px] text-lead text-fg-muted">
                Visuvate crafts focused digital experiences that captivate
                audiences and drive growth. Combining bold design with smart
                strategy, we elevate your brand to win and convert—seamlessly.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/about-us"
                  className="inline-flex items-center rounded-[12px] border border-transparent bg-fg px-[15px] py-[9px] text-[14px] leading-none font-medium text-bg transition-colors hover:bg-fg-strong"
                >
                  <RollText text="About Us" />
                </Link>
                <Link
                  href="/works"
                  className="inline-flex items-center rounded-[12px] border border-line-strong px-[15px] py-[9px] text-[14px] leading-none font-medium transition-colors hover:border-fg-subtle hover:bg-surface"
                >
                  <RollText text="See our work" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

