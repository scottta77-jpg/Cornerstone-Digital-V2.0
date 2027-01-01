"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { lockScroll, unlockScroll } from "@/lib/lenis";
import { BRAND } from "@/lib/brand";
import { CornerstoneWordmark } from "./BrandMarks";
import RollText from "./RollText";

function ThemeSwitch() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const busyRef = useRef(false);

  useEffect(() => {
    const sync = () => {
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "light" || attr === "dark") setTheme(attr);
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => mo.disconnect();
  }, []);

  const toggle = useCallback(() => {
    if (busyRef.current) return;
    const nextActive: "dark" | "light" = theme === "dark" ? "light" : "dark";
    const curUser =
      document.documentElement.getAttribute("data-user-theme") === "light"
        ? "light"
        : "dark";
    const nextUser: "dark" | "light" = curUser === "dark" ? "light" : "dark";
    const apply = () => {
      document.documentElement.setAttribute("data-user-theme", nextUser);
      document.documentElement.setAttribute("data-theme", nextActive);
      setTheme(nextActive);
      try {
        localStorage.setItem("vv-theme", nextUser);
      } catch {}
      window.dispatchEvent(
        new CustomEvent("vv:user-theme-change", { detail: nextUser })
      );
    };

    const startVT = (
      document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      }
    ).startViewTransition?.bind(document);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!startVT || reduced) {
      apply();
      return;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const rect = btnRef.current?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : w / 2;
    const cy = rect ? rect.top + rect.height / 2 : h / 2;
    const maxR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
    const pct = (v: number, total: number) => `${(v / total) * 100}%`;
    const rPct = `${(maxR / (Math.hypot(w, h) / Math.SQRT2)) * 100}%`;
    const center = `${pct(cx, w)} ${pct(cy, h)}`;
    const fromClip = `circle(0% at ${center})`;
    const toClip = `circle(${rPct} at ${center})`;
    const root = document.documentElement;

    busyRef.current = true;
    root.dataset.vvThemeVt = "active";
    root.style.setProperty("--vv-theme-clip-from", fromClip);

    const vt = startVT(() => flushSync(apply));
    vt.finished
      .finally(() => {
        busyRef.current = false;
        delete root.dataset.vvThemeVt;
        root.style.removeProperty("--vv-theme-clip-from");
      })
      .catch(() => {});

    vt.ready
      .then(() => {
        root.animate(
          { clipPath: [fromClip, toClip] },
          {
            duration: 480,
            easing: "ease-in-out",
            fill: "forwards",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});
  }, [theme]);

  return (
    <button
      ref={btnRef}
      onClick={toggle}
      role="switch"
      aria-checked={theme === "light"}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className="relative h-6 w-[46px] rounded-full border border-line-strong bg-surface-strong transition-colors"
    >
      <span
        className={`absolute top-[2px] left-[2px] size-[18px] rounded-full transition-transform duration-300 ${
          theme === "light" ? "translate-x-[22px] bg-blue-500" : "bg-white"
        }`}
      />
    </button>
  );
}

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Works", href: "/works" },
  { label: "Services", href: "/services" },
  { label: "Blog", href: "/blog" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isWorks = pathname === "/works";
  const hasDarkHero = pathname === "/" || isWorks;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [floating, setFloating] = useState(false);
  const [worksRevealed, setWorksRevealed] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const hiddenOnWorks = isWorks && !worksRevealed;

  useEffect(() => {
    if (isWorks) {
      const syncWorks = () => {
        const services = document.getElementById("services");
        if (!services) {
          setWorksRevealed(false);
          setScrolled(false);
          setFloating(false);
          return;
        }
        const rect = services.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        // Keep the navbar hidden throughout the HeroScreenWell stop-scroll animation;
        // show full-width once the page moves down into the "What we build" section.
        const revealed = rect.top <= vh * 0.65;
        // Animate centrally into the floating pill as the user continues scrolling down.
        const centered = rect.top <= -80;
        setWorksRevealed(revealed);
        setScrolled(centered);
        setFloating(centered);
        if (!revealed) setMenuOpen(false);
      };

      syncWorks();
      const raf = requestAnimationFrame(syncWorks);
      window.addEventListener("scroll", syncWorks, { passive: true });
      window.addEventListener("resize", syncWorks);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("scroll", syncWorks);
        window.removeEventListener("resize", syncWorks);
      };
    }

    setWorksRevealed(false);

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y <= 24) setFloating(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const homeCurtain =
      pathname === "/" ? document.getElementById("home-curtain") : null;
    if (homeCurtain) {
      const syncHomeFloat = () =>
        setFloating(homeCurtain.getBoundingClientRect().top <= 0);
      syncHomeFloat();
      window.addEventListener("scroll", syncHomeFloat, { passive: true });
      window.addEventListener("resize", syncHomeFloat);
      return () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("scroll", syncHomeFloat);
        window.removeEventListener("resize", syncHomeFloat);
      };
    }

    const hero = document.getElementById("hero");
    if (hero && typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(([entry]) =>
        setFloating(!entry.isIntersecting)
      );
      io.observe(hero);
      return () => {
        window.removeEventListener("scroll", onScroll);
        io.disconnect();
      };
    }

    const onFloatScroll = () => setFloating(window.scrollY > 480);
    onFloatScroll();
    window.addEventListener("scroll", onFloatScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onFloatScroll);
    };
  }, [pathname, isWorks]);

  useEffect(() => {
    if (!menuOpen) return;
    lockScroll();
    return unlockScroll;
  }, [menuOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 981px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMenuOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const focusable = () =>
      Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>(
          "a[href], button, [tabindex='0']"
        ) ?? []
      );
    focusable()[0]?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
      if (e.key !== "Tab") return;
      const items = focusable();
      const first = items[0];
      const last = items[items.length - 1];
      if (
        e.shiftKey &&
        (document.activeElement === first ||
          document.activeElement === menuButtonRef.current)
      ) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      menuButtonRef.current?.focus({ preventScroll: true });
    };
  }, [menuOpen]);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : !href.includes("#") && pathname.startsWith(href);

  return (
    <>
      <header
        data-scrolled={scrolled}
        data-menu-open={menuOpen}
        data-hidden-works={hiddenOnWorks}
        aria-hidden={hiddenOnWorks || undefined}
        inert={hiddenOnWorks || undefined}
        className={`${
          hasDarkHero ? "hh-home-header" : ""
        } fixed inset-x-0 top-0 z-[200] border-b transition-[padding,background-color,border-color,backdrop-filter,opacity,translate] duration-500 ease-brand motion-reduce:transition-none ${
          hiddenOnWorks
            ? "pointer-events-none -translate-y-full opacity-0"
            : "translate-y-0 opacity-100"
        } ${
          scrolled
            ? "border-line bg-[var(--vv-nav-bg)] backdrop-blur-xl backdrop-saturate-150"
            : "border-transparent"
        } ${
          floating
            ? "min-[981px]:border-transparent min-[981px]:bg-transparent min-[981px]:pt-5 min-[981px]:backdrop-filter-none"
            : ""
        }`}
      >
        <div
          className={`mx-auto grid max-w-[1380px] grid-cols-[auto_1fr] items-center gap-5 px-6 py-4 transition-[max-width,padding,background-color,border-radius,box-shadow,backdrop-filter] duration-500 ease-brand motion-reduce:transition-none min-[981px]:grid-cols-[1fr_auto_1fr] ${
            floating
              ? "min-[981px]:max-w-[920px] min-[981px]:rounded-[8px] min-[981px]:bg-[var(--vv-nav-bg)] min-[981px]:px-3 min-[981px]:py-3 min-[981px]:ring-1 min-[981px]:ring-white/10 min-[981px]:backdrop-blur-xl min-[981px]:backdrop-saturate-150"
              : "md:px-8"
          }`}
        >
          <Link
            href="/"
            aria-label="Cornerstone Digital, home"
            className={`flex items-center justify-self-start ${
              floating ? "min-[981px]:pl-3" : ""
            }`}
          >
            <CornerstoneWordmark className="h-5" />
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 min-[981px]:flex"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`text-[15px] tracking-[-0.01em] transition-colors hover:text-fg ${
                  isActive(item.href) ? "font-medium text-fg" : "text-fg-muted"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 justify-self-end min-[981px]:gap-3.5">
            <ThemeSwitch />
            <Link
              href="/contact"
              className="inline-flex h-[38px] shrink-0 items-center rounded-full border border-transparent bg-fg px-4 text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap text-bg transition-colors hover:bg-fg-strong min-[981px]:h-[36px] min-[981px]:px-[18px]"
            >
              <RollText text="Connect" className="min-[981px]:hidden" />
              <RollText
                text="Let’s Connect"
                className="hidden min-[981px]:inline"
              />
            </Link>
            <button
              ref={menuButtonRef}
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className={`grid size-[42px] shrink-0 place-items-center rounded-full border transition-colors duration-300 ease-brand min-[981px]:hidden ${
                menuOpen ? "border-fg bg-fg" : "border-line-strong"
              }`}
            >
              <span className="relative block h-[10px] w-4">
                <span
                  className={`absolute left-0 block h-[1.5px] w-full transition-[rotate,top,background-color] duration-[380ms] ease-brand motion-reduce:transition-none ${
                    menuOpen
                      ? "top-[4.25px] rotate-45 bg-bg"
                      : "top-0 bg-fg"
                  }`}
                />
                <span
                  className={`absolute left-0 block h-[1.5px] w-full transition-[rotate,top,background-color] duration-[380ms] ease-brand motion-reduce:transition-none ${
                    menuOpen
                      ? "top-[4.25px] -rotate-45 bg-bg"
                      : "top-[8.5px] bg-fg"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div
        ref={menuRef}
        id="site-menu"
        inert={!menuOpen}
        className={`fixed inset-0 z-[190] flex flex-col justify-between bg-bg px-6 pt-[104px] pb-10 transition-[clip-path] duration-[600ms] ease-brand min-[981px]:hidden ${
          menuOpen
            ? "[clip-path:inset(0)]"
            : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <nav aria-label="Site" className="flex flex-col">
          {NAV_LINKS.map((item, idx) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                style={{
                  transitionDelay: menuOpen ? `${180 + 55 * idx}ms` : "0ms",
                }}
                className={`group flex items-baseline gap-4 border-b py-[13px] transition-[opacity,translate,border-color] duration-[550ms] ease-brand motion-reduce:transition-none ${
                  menuOpen
                    ? "translate-y-0 opacity-100"
                    : "translate-y-4 opacity-0"
                } ${active ? "border-fg/25" : "border-line"}`}
              >
                <span
                  className={`w-6 shrink-0 text-[11px] tabular-nums transition-colors ${
                    active ? "text-fg" : "text-fg-subtle"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span
                  className={`font-display text-[34px] leading-[1.15] font-medium tracking-h2 transition-[translate,color] duration-300 ease-brand group-hover:translate-x-1 ${
                    active ? "text-fg" : "text-fg-muted"
                  }`}
                >
                  {item.label}
                </span>
                {active ? (
                  <span
                    aria-hidden={true}
                    className="ml-auto size-1.5 self-center rounded-full bg-blue-500"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div
          style={{
            transitionDelay: menuOpen ? `${180 + 55 * NAV_LINKS.length}ms` : "0ms",
          }}
          className={`flex flex-col gap-4 transition-[opacity,translate] duration-[550ms] ease-brand motion-reduce:transition-none ${
            menuOpen ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          <Link
            href="/contact"
            onClick={() => setMenuOpen(false)}
            className="inline-flex h-[52px] w-full items-center justify-center rounded-full bg-blue-500 text-[15px] font-medium text-white transition-opacity hover:opacity-90"
          >
            <RollText text="Let’s Connect" />
          </Link>
          <a
            href={`mailto:${BRAND.email}`}
            className="text-center text-[13px] text-fg-subtle transition-colors hover:text-fg-muted"
          >
            {BRAND.email}
          </a>
        </div>
      </div>
    </>
  );
}
