"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const DIRECTION_MAP = {
  right: { prop: "scaleX", origin: "right center" },
  left: { prop: "scaleX", origin: "left center" },
  up: { prop: "scaleY", origin: "center top" },
  down: { prop: "scaleY", origin: "center bottom" },
} as const;

const CHROME_GRADIENT =
  "linear-gradient(100deg, #8e9299 0%, #e9eaec 28%, #ffffff 46%, #c4c7cc 64%, #f2f2f3 82%, #9da1a8 100%)";

export interface MarkerTextProps {
  as?: "h1" | "h2" | "h3" | "p" | "div" | "span";
  children: ReactNode;
  className?: string;
  direction?: keyof typeof DIRECTION_MAP;
  color?: string;
  trigger?: "scroll" | "manual" | "immediate";
  start?: string;
  stagger?: number;
  duration?: number;
  ease?: string;
  fromEnd?: boolean;
}

export default function MarkerText({
  as: Tag = "p",
  children,
  className,
  direction = "right",
  color = CHROME_GRADIENT,
  trigger = "scroll",
  start = "top 90%",
  stagger = 100,
  duration = 0.6,
  ease = "power3.inOut",
  fromEnd = false,
}: MarkerTextProps) {
  const elRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const el = elRef.current;
      if (!el) return;
      const dirCfg = DIRECTION_MAP[direction];
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(el, { autoAlpha: 1 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        let tl: gsap.core.Timeline | null = null;
        let st: ScrollTrigger | null = null;
        let manualDone = false;

        const split = SplitText.create(el, {
          type: "lines",
          linesClass: "highlight-marker-line",
          autoSplit: true,
          onSplit(self) {
            tl?.kill();
            st?.kill();
            el.querySelectorAll(".highlight-marker-bar").forEach((b) => b.remove());

            const lines = self.lines;
            const timeline = gsap.timeline({ paused: true });

            lines.forEach((line, idx) => {
              gsap.set(line, {
                position: "relative",
                overflow: "hidden",
                paddingBottom: "0.12em",
                marginBottom: "-0.12em",
              });

              const bar = document.createElement("div");
              bar.className = "highlight-marker-bar";
              Object.assign(bar.style, {
                background: color,
                transformOrigin: dirCfg.origin,
              });
              line.appendChild(bar);

              const order = fromEnd ? lines.length - 1 - idx : idx;
              timeline.to(
                bar,
                { [dirCfg.prop]: 0, duration, ease },
                (stagger / 1000) * order
              );
            });

            gsap.set(el, { autoAlpha: 1 });
            tl = timeline;
            if (manualDone) timeline.progress(1);

            if (trigger === "immediate") {
              timeline.play();
            } else if (trigger === "scroll") {
              st = ScrollTrigger.create({
                trigger: el,
                start,
                once: true,
                onEnter: () => timeline.play(),
              });
            }
          },
        });

        const onPlay = () => {
          manualDone = true;
          tl?.play();
        };
        const onReset = () => {
          manualDone = false;
          tl?.pause(0);
        };

        if (trigger === "manual") {
          el.addEventListener("marker:play", onPlay);
          el.addEventListener("marker:reset", onReset);
        }

        return () => {
          el.removeEventListener("marker:play", onPlay);
          el.removeEventListener("marker:reset", onReset);
          tl?.kill();
          st?.kill();
          split.revert();
          el.querySelectorAll(".highlight-marker-bar").forEach((b) => b.remove());
        };
      });

      return () => mm.revert();
    },
    { scope: elRef, dependencies: [direction, color, trigger, start, stagger, duration, ease, fromEnd] }
  );

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        elRef.current = node;
      }}
      className={className}
      data-highlight-marker-reveal=""
      data-marker-manual={trigger === "manual" ? "" : undefined}
    >
      {children}
    </Tag>
  );
}

