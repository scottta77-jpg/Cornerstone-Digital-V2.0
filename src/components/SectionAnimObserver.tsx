"use client";

import { useEffect } from "react";

export default function SectionAnimObserver() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = Array.from(document.querySelectorAll("section, footer"));
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const target = entry.target;
          if (entry.isIntersecting) {
            target.removeAttribute("data-anim");
          } else {
            target.setAttribute("data-anim", "paused");
          }
        }
      },
      { rootMargin: "100% 0px" }
    );
    for (const el of els) io.observe(el);
    return () => io.disconnect();
  }, []);

  return null;
}

