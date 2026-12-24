"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TECH_LOGOS = [
  { name: "Wix Studio", src: "/tech/wix-studio.webp", w: 720 },
  { name: "Notion", src: "/tech/notion.webp", w: 348 },
  { name: "Figma", src: "/tech/figma.webp", w: 433 },
  { name: "Adobe", src: "/tech/adobe.webp", w: 455 },
  { name: "Claude", src: "/tech/claude.svg", w: 550 },
  { name: "Framer", src: "/tech/framer.svg", w: 446 },
  { name: "Blender", src: "/tech/blender.webp", w: 447 },
  { name: "Google Analytics", src: "/tech/analytics.webp", w: 489 },
];

export default function TechStackSection() {
  const ref = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".ts-logo", {
        opacity: 0,
        y: 14,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.05,
        scrollTrigger: {
          trigger: ref.current,
          start: "top 88%",
          once: true,
        },
      });
    },
    { scope: ref }
  );

  return (
    <section
      ref={ref}
      aria-label="Tools and platforms we build with"
      className="px-6 py-[clamp(40px,5vw,72px)] md:px-8"
    >
      <div
        className="relative overflow-hidden sm:hidden"
        style={{
          maskImage:
            "linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent)",
        }}
      >
        <div className="ts-ticker flex w-max gap-[52px]">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              className="flex shrink-0 items-center gap-[52px]"
              aria-hidden={copy === 1}
            >
              {TECH_LOGOS.map((item) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={item.name}
                  src={item.src}
                  alt={copy === 0 ? item.name : ""}
                  width={Math.round((22 * item.w) / 120)}
                  height={22}
                  loading="lazy"
                  decoding="async"
                  className="tech-logo max-w-none shrink-0 select-none"
                  style={{ display: "block", height: 22, width: "auto" }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto hidden w-full max-w-[560px] grid-cols-2 items-center justify-items-center gap-y-[29px] sm:grid sm:grid-cols-4">
        {TECH_LOGOS.map((item, idx) => {
          const col = idx % 4;
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={item.name}
              src={item.src}
              alt={item.name}
              width={Math.round((22 * item.w) / 120)}
              height={22}
              loading="lazy"
              decoding="async"
              className={`ts-logo tech-logo select-none ${
                col === 0
                  ? "sm:justify-self-start"
                  : col === 3
                  ? "sm:justify-self-end"
                  : "sm:justify-self-center"
              }`}
              style={{ display: "block", height: 22, width: "auto" }}
            />
          );
        })}
      </div>
    </section>
  );
}

