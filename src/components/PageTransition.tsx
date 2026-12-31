"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { scrollTopImmediate } from "@/lib/lenis";

const ROUTE_LABELS: Record<string, string> = {
  "": "Home",
  "about-us": "About Us",
  works: "Works",
  services: "Services",
  blog: "Blog",
  contact: "Contact",
  "privacy-policy": "Privacy",
  "terms-and-conditions": "Terms",
};

function getPageLabel(pathname: string): string {
  const clean = pathname.replace(/\/+$/, "");
  if (!clean || clean === "/") return "Home";
  if (clean === "/contact/thank-you") return "Thank You";
  const seg = clean.split("/")[1] || "";
  if (ROUTE_LABELS[seg]) return ROUTE_LABELS[seg];
  return seg
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Replicates raster-template.webflow.io's G33 stair page transition:
 * - 4 staggered column panels rising from bottom (`scaleY: 0 -> 1`, 0.65s, expo.inOut, stagger 0.05s)
 * - Oversized destination page name rising character-by-character with blur (`blur(16px) -> 0`, 0.75s, expo.out, stagger 0.04s)
 * - On destination mount: characters lift & blur away (`0.5s`, power3.in, stagger 0.035s),
 *   columns fold upward (`scaleY: 1 -> 0`, 0.75s, expo.inOut, stagger 0.05s),
 *   and incoming page content glides smoothly into place.
 */
export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();

  const [label, setLabel] = useState(() => getPageLabel(pathname));
  const containerRef = useRef<HTMLDivElement | null>(null);
  const colsRef = useRef<HTMLDivElement[]>([]);
  const nameRef = useRef<HTMLDivElement | null>(null);
  const pendingRef = useRef<{ path: string; pop: boolean; hasHash: boolean } | null>(null);
  const fallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const mainTweenRef = useRef<gsap.core.Tween | null>(null);
  const currentPathRef = useRef(pathname);

  const getChars = () =>
    Array.from(
      nameRef.current?.querySelectorAll<HTMLElement>("[data-ptr-char]") ?? []
    );

  const resetHidden = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    el.style.visibility = "hidden";
    el.style.pointerEvents = "none";
    gsap.set(colsRef.current, { scaleY: 0 });
  }, []);

  const reveal = useCallback(() => {
    const pending = pendingRef.current;
    pendingRef.current = null;
    if (fallbackRef.current) {
      clearTimeout(fallbackRef.current);
      fallbackRef.current = null;
    }

    const el = containerRef.current;
    if (!el) return;

    activeTlRef.current?.kill();
    mainTweenRef.current?.kill();

    const cols = colsRef.current.filter(Boolean);
    const chars = getChars();
    const mainEl = document.getElementById("vv-main");

    // Cancel incoming main lift immediately if user scrolls early (protects sticky sections)
    const cancelMainLift = () => {
      if (mainTweenRef.current) {
        mainTweenRef.current.kill();
        mainTweenRef.current = null;
        if (mainEl) gsap.set(mainEl, { clearProps: "transform" });
      }
    };

    const tl = gsap.timeline({
      onComplete: () => {
        activeTlRef.current = null;
        window.removeEventListener("wheel", cancelMainLift);
        window.removeEventListener("touchstart", cancelMainLift);
        resetHidden();
      },
    });
    activeTlRef.current = tl;

    if (chars.length) {
      tl.to(
        chars,
        {
          yPercent: -60,
          autoAlpha: 0,
          filter: "blur(14px)",
          duration: 0.5,
          stagger: 0.035,
          ease: "power3.in",
        },
        0
      );
    }

    tl.to(
      cols,
      {
        scaleY: 0,
        transformOrigin: "50% 0%",
        duration: 0.75,
        ease: "expo.inOut",
        stagger: 0.05,
      },
      0.22
    );

    if (mainEl && !pending?.hasHash) {
      window.addEventListener("wheel", cancelMainLift, { passive: true, once: true });
      window.addEventListener("touchstart", cancelMainLift, { passive: true, once: true });
      tl.add(() => {
        mainTweenRef.current = gsap.from(mainEl, {
          y: () => Math.round(window.innerHeight * 0.16),
          duration: 1.15,
          ease: "expo.out",
          clearProps: "transform",
          onComplete: () => {
            mainTweenRef.current = null;
          },
        });
      }, 0.3);
    }
  }, [resetHidden]);

  useEffect(() => {
    currentPathRef.current = pathname;
    if (pendingRef.current !== null) {
      if (!pendingRef.current.pop && !pendingRef.current.hasHash) {
        scrollTopImmediate();
      }
      reveal();
    }
  }, [pathname, reveal]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        activeTlRef.current?.kill();
        pendingRef.current = null;
        resetHidden();
      }
    };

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
      const nextLabel = getPageLabel(url.pathname);
      pendingRef.current = {
        path: url.pathname,
        pop: false,
        hasHash: Boolean(url.hash),
      };

      // Prefetch target route while the stair cover animation plays
      try {
        router.prefetch(dest);
      } catch {}

      if (fallbackRef.current) clearTimeout(fallbackRef.current);
      fallbackRef.current = setTimeout(reveal, 4500);

      // Synchronously mount destination label characters before GSAP animates them
      flushSync(() => {
        setLabel(nextLabel);
      });

      const el = containerRef.current;
      if (!el) {
        router.push(dest);
        return;
      }

      activeTlRef.current?.kill();
      mainTweenRef.current?.kill();

      const cols = colsRef.current.filter(Boolean);
      const chars = getChars();

      el.style.visibility = "visible";
      el.style.pointerEvents = "auto";

      const tl = gsap.timeline({
        onComplete: () => {
          router.push(dest);
        },
      });
      activeTlRef.current = tl;

      tl.fromTo(
        cols,
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: "50% 100%",
          duration: 0.65,
          ease: "expo.inOut",
          stagger: 0.05,
        },
        0
      );

      if (chars.length) {
        tl.fromTo(
          chars,
          { yPercent: 70, autoAlpha: 0, filter: "blur(16px)" },
          {
            yPercent: 0,
            autoAlpha: 1,
            filter: "blur(0px)",
            duration: 0.75,
            stagger: 0.04,
            ease: "expo.out",
          },
          0.32
        );
      }

      tl.to({}, { duration: 0.1 });
    };

    const onPopState = () => {
      if (
        pendingRef.current !== null ||
        location.pathname === currentPathRef.current
      ) {
        return;
      }
      const nextLabel = getPageLabel(location.pathname);
      flushSync(() => {
        setLabel(nextLabel);
      });

      const el = containerRef.current;
      if (el) {
        pendingRef.current = {
          path: location.pathname,
          pop: true,
          hasHash: Boolean(location.hash),
        };
        activeTlRef.current?.kill();
        gsap.set(colsRef.current, { scaleY: 1, transformOrigin: "50% 0%" });
        gsap.set(getChars(), { yPercent: 0, autoAlpha: 1, filter: "blur(0px)" });
        el.style.visibility = "visible";
        el.style.pointerEvents = "auto";
        if (fallbackRef.current) clearTimeout(fallbackRef.current);
        fallbackRef.current = setTimeout(reveal, 4500);
      }
    };

    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      if (fallbackRef.current) clearTimeout(fallbackRef.current);
      activeTlRef.current?.kill();
      mainTweenRef.current?.kill();
    };
  }, [router, reveal, resetHidden]);

  const chars = Array.from(label);

  return (
    <div
      ref={containerRef}
      data-ptr="true"
      aria-hidden={true}
      className="fixed inset-0 z-[400] grid grid-rows-[minmax(0,1fr)] grid-cols-[1rem_repeat(4,minmax(0,1fr))_1rem] sm:grid-cols-[1.25rem_repeat(4,minmax(0,1fr))_1.25rem]"
      style={{ visibility: "hidden", pointerEvents: "none" }}
    >
      {(["1 / 3", "3 / 4", "4 / 5", "5 / 7"] as const).map((gridColumn, idx) => (
        <div
          key={idx}
          ref={(el) => {
            if (el) colsRef.current[idx] = el;
          }}
          className="will-change-transform"
          style={{
            gridRow: "1 / 2",
            gridColumn,
            backgroundColor: "var(--vv-surface)",
            boxShadow:
              idx === 3 ? "none" : "inset -1px 0 0 0 var(--vv-border)",
            transform: "scaleY(0)",
          }}
        />
      ))}

      <div
        className="z-[1] self-end overflow-clip px-[0.6rem] pb-10 sm:px-3"
        style={{
          gridArea: "1 / 2 / 2 / 6",
          color: "var(--vv-text-primary)",
        }}
      >
        <div
          ref={nameRef}
          data-ptr-name={label}
          className="flex font-display text-[clamp(3.25rem,13vw,13vw)] leading-[0.85] font-medium tracking-[-0.075em] whitespace-nowrap pb-[0.12em]"
        >
          {chars.map((ch, idx) => (
            <span
              key={`${label}-${idx}`}
              data-ptr-char="true"
              className="inline-block will-change-[transform,opacity,filter]"
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
