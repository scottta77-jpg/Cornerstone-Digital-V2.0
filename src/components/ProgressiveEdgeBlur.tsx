"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Replicates fourstripes.com.au's global top and bottom viewport progressive blur
 * (`fs: edge blur · v4.4.0`), with three masked backdrop-filter passes, smooth
 * `--fs-blur-k` entrance/transitions, mobile-menu suspension, and footer-in-view
 * bottom-edge clearance across all routes.
 */
export default function ProgressiveEdgeBlur() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (typeof IntersectionObserver === "undefined") return;

    const target =
      document.querySelector("[data-footer-blur-clear]") ??
      document.querySelector("footer");

    if (!target) {
      root.classList.remove("fs-at-footer");
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        root.classList.toggle("fs-at-footer", entry.isIntersecting);
      },
      { rootMargin: "0px 0px -20% 0px" }
    );

    io.observe(target);
    return () => {
      io.disconnect();
      root.classList.remove("fs-at-footer");
    };
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector("header[data-menu-open]");
    if (!header || typeof MutationObserver === "undefined") return;

    let releaseTimer = 0;

    const syncMenuState = () => {
      window.clearTimeout(releaseTimer);
      const isOpen = header.getAttribute("data-menu-open") === "true";
      if (isOpen) {
        root.dataset.fsMenuOpen = "true";
        root.classList.add("fs-menu-blur-suspended");
      } else {
        delete root.dataset.fsMenuOpen;
        releaseTimer = window.setTimeout(() => {
          root.classList.remove("fs-menu-blur-suspended");
        }, 600);
      }
    };

    if (header.getAttribute("data-menu-open") === "true") {
      syncMenuState();
    }

    const mo = new MutationObserver(syncMenuState);
    mo.observe(header, {
      attributes: true,
      attributeFilter: ["data-menu-open"],
    });

    return () => {
      window.clearTimeout(releaseTimer);
      mo.disconnect();
      delete root.dataset.fsMenuOpen;
      root.classList.remove("fs-menu-blur-suspended");
    };
  }, []);

  return (
    <>
      <div className="progressive-blur is--top" aria-hidden="true">
        <div className="progressive-blur__layer is--1" />
        <div className="progressive-blur__layer is--2" />
        <div className="progressive-blur__layer is--3" />
      </div>

      <div className="progressive-blur" aria-hidden="true">
        <div className="progressive-blur__layer is--1" />
        <div className="progressive-blur__layer is--2" />
        <div className="progressive-blur__layer is--3" />
      </div>
    </>
  );
}

