"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function RevealGroup({
  children,
  className,
  y = 26,
  stagger = 0.09,
  start = "top 80%",
  duration = 0.75,
  refreshOnComplete = false,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
  stagger?: number;
  start?: string;
  duration?: number;
  refreshOnComplete?: boolean;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const els = gsap.utils.toArray<Element>("[data-reveal]", ref.current);
        if (els.length) {
          gsap.fromTo(
            els,
            { y, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration,
              ease: "power3.out",
              stagger,
              scrollTrigger: {
                trigger: ref.current,
                start,
              },
              clearProps: "transform,opacity",
              onComplete: refreshOnComplete ? () => ScrollTrigger.refresh() : undefined,
            }
          );
        }
      });
      return () => mm.revert();
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

