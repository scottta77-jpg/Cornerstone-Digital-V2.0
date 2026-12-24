"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { scrollTopImmediate } from "@/lib/lenis";

export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const colsRef = useRef<HTMLDivElement[]>([]);
  const logoRef = useRef<SVGSVGElement | null>(null);
  const pendingRef = useRef<{ path: string; pop: boolean } | null>(null);
  const fallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentPathRef = useRef(pathname);

  const reveal = useCallback(() => {
    const isPop = pendingRef.current?.pop ?? false;
    pendingRef.current = null;
    if (fallbackRef.current) clearTimeout(fallbackRef.current);
    const el = containerRef.current;
    if (!el) return;
    gsap
      .timeline({
        onComplete: () => {
          el.style.visibility = "hidden";
          el.style.pointerEvents = "none";
        },
      })
      .to(logoRef.current, { opacity: 0, duration: 0.18, ease: "power2.in" }, 0)
      .to(
        colsRef.current,
        {
          yPercent: isPop ? 100 : -100,
          duration: 0.46,
          ease: "power3.inOut",
          stagger: { each: 0.05, from: "start" },
        },
        0.06
      );
  }, []);

  useEffect(() => {
    currentPathRef.current = pathname;
    if (pendingRef.current !== null) {
      if (!pendingRef.current.pop) scrollTopImmediate();
      reveal();
    }
  }, [pathname, reveal]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const anchor = (e.target as HTMLElement | null)?.closest?.("a");
      const href = anchor?.getAttribute("href");
      if (
        !anchor ||
        !href ||
        anchor.hasAttribute("download") ||
        (anchor.target && anchor.target !== "_self") ||
        /^(mailto:|tel:|#)/i.test(href)
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(href, location.href);
      } catch {
        return;
      }
      if (
        url.origin !== location.origin ||
        url.pathname.startsWith("/admin") ||
        url.pathname === location.pathname
      ) {
        return;
      }
      if (pendingRef.current !== null) {
        e.preventDefault();
        return;
      }

      e.preventDefault();
      const dest = url.pathname + url.search + url.hash;
      pendingRef.current = { path: url.pathname, pop: false };
      fallbackRef.current = setTimeout(reveal, 4000);

      const cover = new Promise<void>((resolve) => {
        const el = containerRef.current;
        if (!el) return resolve();
        gsap.set(colsRef.current, { yPercent: 100 });
        gsap.set(logoRef.current, { opacity: 0, scale: 0.86 });
        el.style.visibility = "visible";
        el.style.pointerEvents = "auto";
        const fromIdx = Math.min(
          4,
          Math.max(0, Math.floor((e.clientX / (window.innerWidth || 1)) * 5))
        );
        gsap
          .timeline({ onComplete: resolve })
          .to(
            colsRef.current,
            {
              yPercent: 0,
              duration: 0.38,
              ease: "power3.inOut",
              stagger: { each: 0.05, from: fromIdx },
            },
            0
          )
          .to(
            logoRef.current,
            { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out" },
            0.2
          );
      });

      cover.then(() => {
        router.push(dest);
      });
    };

    const onPopState = () => {
      if (pendingRef.current !== null || location.pathname === currentPathRef.current) {
        return;
      }
      const el = containerRef.current;
      if (el) {
        pendingRef.current = { path: location.pathname, pop: true };
        gsap.set(colsRef.current, { yPercent: 0 });
        gsap.set(logoRef.current, { opacity: 1, scale: 1 });
        el.style.visibility = "visible";
        el.style.pointerEvents = "auto";
        fallbackRef.current = setTimeout(reveal, 4000);
      }
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      if (fallbackRef.current) clearTimeout(fallbackRef.current);
    };
  }, [router, reveal]);

  return (
    <div
      ref={containerRef}
      aria-hidden={true}
      className="fixed inset-0 z-[400]"
      style={{ visibility: "hidden", pointerEvents: "none" }}
    >
      <div className="absolute inset-0 flex">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            ref={(el) => {
              if (el) colsRef.current[idx] = el;
            }}
            className="h-full flex-1"
            style={{
              background: "var(--vv-bg)",
              marginRight: idx === 4 ? 0 : -1,
            }}
          />
        ))}
      </div>
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <svg
          ref={logoRef}
          viewBox="0 0 516 516"
          className="w-[52px]"
          fill="currentColor"
          style={{ opacity: 0, color: "var(--vv-text-primary)" }}
        >
          <path d="M516,0l-7.17,14.33-221.01,442.02-29.69,59.4-.13.25-.13-.25-31.27-62.55-36.24-72.49c8.88-51.64,46.83-124.31,50.89-132-24.36,29.21-48.72,58.41-73.09,87.62L0,0l160.35,31.73s65.16,121.41,97.75,177.32L350.46,31.91,516,0Z" />
        </svg>
      </div>
    </div>
  );
}

