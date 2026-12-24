"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, useGSAP);

export default function SplitHeading({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const scopeRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const heading = scopeRef.current?.querySelector("h1, h2");
      if (!heading) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(heading, { autoAlpha: 0 });
        let split: SplitText | null = null;
        let cancelled = false;
        document.fonts.ready.then(() => {
          if (cancelled || !scopeRef.current) return;
          heading.setAttribute("aria-label", heading.textContent?.trim() ?? "");
          split = SplitText.create(heading, {
            type: "words,chars",
            aria: "none",
            tag: "span",
          });
          gsap.set(heading, { autoAlpha: 1 });
          gsap.from(split.chars, {
            opacity: 0,
            yPercent: 45,
            filter: "blur(7px)",
            duration: 0.7,
            stagger: 0.017,
            delay: 0.1,
            ease: "power2.out",
            onComplete: () => split?.revert(),
          });
        });
        return () => {
          cancelled = true;
          split?.revert();
        };
      });
      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  return (
    <div ref={scopeRef} className={className}>
      {children}
    </div>
  );
}

