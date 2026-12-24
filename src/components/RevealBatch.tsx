"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function RevealBatch({
  children,
  className,
  refresh,
  selector = "[data-reveal]",
  distance = 34,
  stagger = 0.1,
}: {
  children: ReactNode;
  className?: string;
  refresh?: unknown;
  selector?: string;
  distance?: number;
  stagger?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const els = gsap.utils.toArray<Element>(selector, ref.current);
        if (!els.length) return;
        gsap.set(els, { y: distance, opacity: 0 });
        const triggers = ScrollTrigger.batch(els, {
          start: "top 92%",
          onEnter: (batch) =>
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              duration: 0.7,
              ease: "power3.out",
              stagger,
              overwrite: true,
              clearProps: "transform,opacity",
            }),
        });
        return () => triggers.forEach((t) => t.kill());
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [refresh, selector, distance, stagger] }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

