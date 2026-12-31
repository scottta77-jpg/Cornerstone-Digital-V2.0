"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Scheme = "dark" | "light";

function readUserTheme(): Scheme {
  if (typeof document === "undefined") return "dark";
  const attr = document.documentElement.getAttribute("data-user-theme");
  if (attr === "light" || attr === "dark") return attr;
  try {
    const saved = localStorage.getItem("vv-theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {}
  return document.documentElement.getAttribute("data-theme") === "light"
    ? "light"
    : "dark";
}

function flipScheme(scheme: Scheme): Scheme {
  return scheme === "dark" ? "light" : "dark";
}

/**
 * Replicates perspective.design's midpoint scroll background colour switch
 * (`top <= innerHeight / 2 && bottom > innerHeight / 2`), starting strictly
 * at the "Elevate your digital footprint." (#services) section on the homepage
 * while preserving the user's Night/Day base theme everywhere above it and on
 * all other routes.
 */
export default function ScrollThemeController() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const isHome = pathname === "/";

    if (!isHome) {
      delete root.dataset.scrollThemeReady;
      delete root.dataset.pageScheme;
      const base = readUserTheme();
      root.setAttribute("data-user-theme", base);
      if (root.getAttribute("data-theme") !== base) {
        root.setAttribute("data-theme", base);
      }
      return;
    }

    let lastApplied: string = root.getAttribute("data-theme") ?? "";

    const getSections = () =>
      Array.from(document.querySelectorAll<HTMLElement>("[data-scroll-theme]"));

    const sync = () => {
      // Never interfere mid-flight with a manual circular View Transition click
      if (root.dataset.vvThemeVt === "active") {
        lastApplied = root.getAttribute("data-theme") ?? "";
        return;
      }

      const userTheme = readUserTheme();
      if (root.getAttribute("data-user-theme") !== userTheme) {
        root.setAttribute("data-user-theme", userTheme);
      }

      const sections = getSections();
      if (!sections.length) return;

      const mid = window.innerHeight / 2;
      const elevateGate = document.getElementById("services") ?? sections[0];
      const gateRect = elevateGate.getBoundingClientRect();

      let targetScheme: Scheme = userTheme;

      // Do not start any scroll colour switching until "Elevate your digital footprint." reaches 50vh
      if (gateRect.top <= mid) {
        let activeSection: HTMLElement | undefined;
        for (let i = sections.length - 1; i >= 0; i--) {
          const rect = sections[i].getBoundingClientRect();
          if (rect.top <= mid && rect.bottom > mid) {
            activeSection = sections[i];
            break;
          }
        }
        // Fallback when scrolled near the very bottom below the midpoint
        if (!activeSection) {
          for (let i = sections.length - 1; i >= 0; i--) {
            if (sections[i].getBoundingClientRect().top <= mid) {
              activeSection = sections[i];
              break;
            }
          }
        }

        const mode = activeSection?.dataset.scrollTheme;
        if (mode === "invert") {
          targetScheme = flipScheme(userTheme);
        } else if (mode === "dark" || mode === "light") {
          targetScheme = mode;
        } else {
          targetScheme = userTheme;
        }
      }

      if (targetScheme !== lastApplied || root.getAttribute("data-theme") !== targetScheme) {
        lastApplied = targetScheme;
        root.setAttribute("data-theme", targetScheme);
        root.dataset.pageScheme = targetScheme;
      }
    };

    sync();

    // Enable smooth 0.5s CSS custom-property transitions after initial sync
    const rafId = requestAnimationFrame(() => {
      root.dataset.scrollThemeReady = "true";
    });

    const st = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: sync,
    });

    const onUserThemeChange = () => {
      lastApplied = "";
      sync();
    };

    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    window.addEventListener("vv:user-theme-change", onUserThemeChange);
    const ro = new ResizeObserver(sync);
    ro.observe(document.body);

    return () => {
      cancelAnimationFrame(rafId);
      st.kill();
      ro.disconnect();
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("vv:user-theme-change", onUserThemeChange);
      delete root.dataset.scrollThemeReady;
      delete root.dataset.pageScheme;
    };
  }, [pathname]);

  return null;
}

