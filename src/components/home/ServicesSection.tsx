"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import BorderShine from "@/components/BorderShine";
import RollText from "@/components/RollText";
import { BRAND } from "@/lib/brand";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

const SERVICE_ITEMS = [
  {
    label: ["Website", "Design"],
    href: BRAND.serviceLinks.websiteDesign,
    viewBox: "4.047 4 39.906 40",
    paths: [
      "M24 4c-.07 0-.15 0-.22.01-2.3.26-4.72 4.56-5.96 10.99h12.36c-1.24-6.43-3.66-10.73-5.96-10.99C24.15 4 24.07 4 24 4m-5.7.83C12.98 6.4 8.59 10.13 6.14 15h8.63c.7-4 1.89-7.62 3.53-10.17m11.4 0C31.34 7.38 32.53 11 33.23 15h8.63c-2.45-4.87-6.84-8.6-12.16-10.17M14.638 18.027a1.25 1.25 0 0 0-1.174 1.077l-.822 5.158-1.497-3.457a1.25 1.25 0 0 0-2.292 0l-1.497 3.457-.822-5.158a1.25 1.25 0 0 0-1.205-1.07 1.25 1.25 0 0 0-1.264 1.462l1.5 9.4a1.25 1.25 0 0 0 2.381.3L10 24.446l2.053 4.748a1.25 1.25 0 0 0 2.38-.299l1.5-9.4a1.25 1.25 0 0 0-1.294-1.469m14 0a1.25 1.25 0 0 0-1.174 1.077l-.822 5.158-1.497-3.457a1.25 1.25 0 0 0-2.292 0l-1.497 3.457-.822-5.158a1.25 1.25 0 0 0-1.205-1.07 1.25 1.25 0 0 0-1.264 1.462l1.5 9.4a1.25 1.25 0 0 0 2.381.3L24 24.446l2.053 4.748a1.25 1.25 0 0 0 2.38-.299l1.5-9.4a1.25 1.25 0 0 0-1.294-1.469m14 0a1.25 1.25 0 0 0-1.174 1.077l-.822 5.158-1.497-3.457a1.25 1.25 0 0 0-2.292 0l-1.497 3.457-.822-5.158a1.25 1.25 0 0 0-1.205-1.07 1.25 1.25 0 0 0-1.264 1.462l1.5 9.4a1.25 1.25 0 0 0 2.381.3L38 24.446l2.053 4.748a1.25 1.25 0 0 0 2.38-.299l1.5-9.4a1.25 1.25 0 0 0-1.294-1.469M6.14 33c2.45 4.87 6.84 8.6 12.16 10.17C16.66 40.62 15.47 37 14.77 33zm11.68 0c1.24 6.43 3.658 10.73 5.958 10.99.07.01.151.01.221.01s.15 0 .22-.01c2.3-.26 4.72-4.56 5.96-10.99zm15.41 0c-.7 4-1.892 7.62-3.532 10.17 5.32-1.57 9.71-5.3 12.16-10.17z",
    ],
  },
  {
    label: ["Website", "Redesign"],
    href: BRAND.serviceLinks.websiteRedesign,
    viewBox: "2.25 2.258 19.502 19.502",
    paths: [
      "M20.94 3.06a2.76 2.76 0 0 0-3.89 0l-.83.83.53.63 2.78 2.78.52.54.9-.9a2.76 2.76 0 0 0 0-3.89Z",
      "m15.64 5.53-.48-.58-4.88 4.88c-.33.33-.51.77-.51 1.24v2.41c0 .41.34.75.75.75h2.41c.47 0 .91-.18 1.24-.51l4.82-4.82-.53-.56-2.81-2.81Z",
      "M12.93 15.74h-2.41c-1.24 0-2.25-1.01-2.25-2.25v-2.41c0-.87.34-1.69.95-2.3l3.52-3.52H6c-2.07 0-3.75 1.68-3.75 3.75v9c0 2.07 1.68 3.75 3.75 3.75h9c2.07 0 3.75-1.68 3.75-3.75v-6.74l-3.52 3.52c-.61.61-1.43.95-2.3.95",
    ],
  },
  {
    label: ["E-commerce", "Websites"],
    href: BRAND.serviceLinks.ecommerceWebsites,
    viewBox: "0 31 512 450",
    paths: [
      "M497 391H217c-12.361 0-19.416-14.111-12-24l19.5-26h232.495c7.15 0 13.306-5.047 14.709-12.058l40-200C513.56 119.66 506.46 111 496.995 111H168.161l-12.242-40.805C148.885 46.751 127.715 31 103.238 31H57c-8.284 0-15 6.716-15 15s6.716 15 15 15h46.238c11.126 0 20.749 7.16 23.946 17.816l73.269 244.246L181 349c-22.249 29.666-1.082 72 36 72h10.02a37.3 37.3 0 0 0-7.52 22.5c0 20.677 16.822 37.5 37.5 37.5s37.5-16.823 37.5-37.5a37.3 37.3 0 0 0-7.521-22.5h90.041a37.3 37.3 0 0 0-7.521 22.5c0 20.677 16.822 37.5 37.5 37.5s37.5-16.823 37.5-37.5a37.3 37.3 0 0 0-7.521-22.5H497c8.284 0 15-6.716 15-15s-6.716-15-15-15m-113.917-80h-31.814l-1.833-36.667h36.397zm5-66.667h-40.147l-1.833-36.667h44.73zM425.917 141h52.781l-7.333 36.667h-48.198zm-5 66.667h44.448l-7.333 36.667h-39.865zm-5 66.666h36.115L444.698 311h-31.531zM395.833 141l-2.75 36.667h-48.48L342.769 141zm-74.602 170h-31.628l-6.417-36.667h36.212zm-3.333-66.667h-39.962l-6.417-36.667h44.545zM312.731 141l1.833 36.667H266.27L259.853 141zm-53.584 170h-30.992l-11-36.667h35.575zm-81.992-170h52.242l6.417 36.667h-47.658zm20 66.667h43.908l6.417 36.667h-39.325z",
      "M135 251H85c-8.284 0-15 6.716-15 15s6.716 15 15 15h50c8.284 0 15-6.716 15-15s-6.716-15-15-15",
      "M85 311H35c-8.284 0-15 6.716-15 15s6.716 15 15 15h50c8.284 0 15-6.716 15-15s-6.716-15-15-15",
      "M35 221h50c8.284 0 15-6.716 15-15s-6.716-15-15-15H35c-8.284 0-15 6.716-15 15s6.716 15 15 15",
      "M50 266c0-8.284-6.716-15-15-15H15c-8.284 0-15 6.716-15 15s6.716 15 15 15h20c8.284 0 15-6.716 15-15",
    ],
  },
  {
    label: ["SEO &", "Search Visibility"],
    href: BRAND.serviceLinks.seo,
    viewBox: "0 0 24 24",
    paths: [
      "M10.5 3a7.5 7.5 0 1 0 4.65 13.38l4.23 4.24a1.25 1.25 0 0 0 1.77-1.77l-4.24-4.23A7.5 7.5 0 0 0 10.5 3Zm0 2.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z",
    ],
  },
  {
    label: ["Local SEO &", "Google Maps"],
    href: BRAND.serviceLinks.localSeo,
    viewBox: "0 0 24 24",
    paths: [
      "M12 2.25c-4.14 0-7.5 3.31-7.5 7.4 0 5.17 6.32 11.24 6.86 11.75a.94.94 0 0 0 1.28 0c.54-.51 6.86-6.58 6.86-11.75 0-4.09-3.36-7.4-7.5-7.4Zm0 10.1a2.75 2.75 0 1 1 0-5.5 2.75 2.75 0 0 1 0 5.5Z",
    ],
  },
  {
    label: ["AI Search", "Optimisation"],
    href: BRAND.serviceLinks.aiSearchOptimisation,
    viewBox: "0 0 24 24",
    paths: [
      "M11 2.5 13.35 8.65 19.5 11l-6.15 2.35L11 19.5l-2.35-6.15L2.5 11l6.15-2.35L11 2.5Zm8 12.5 1.05 2.7 2.7 1.05-2.7 1.05L19 22.5l-1.05-2.7-2.7-1.05 2.7-1.05L19 15Z",
    ],
  },
  {
    label: ["Social Media", "Management"],
    href: BRAND.serviceLinks.socialMediaManagement,
    viewBox: "0 0 24 24",
    paths: [
      "M18 3a3 3 0 0 0-2.82 4.02l-6.37 3.45a3 3 0 1 0 0 3.06l6.37 3.45a3 3 0 1 0 .96-1.76l-6.37-3.45a2.99 2.99 0 0 0 0-1.54l6.37-3.45A3 3 0 1 0 18 3Z",
    ],
  },
  {
    label: ["CRM &", "Lead Automation"],
    href: BRAND.serviceLinks.crmAutomation,
    viewBox: "7 9 34 30",
    paths: [
      "M39.5 28h-31A1.5 1.5 0 0 1 7 26.5v-5A1.5 1.5 0 0 1 8.5 20h31a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5m0-11h-31A1.5 1.5 0 0 1 7 15.5v-5A1.5 1.5 0 0 1 8.5 9h31a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5m0 22h-31A1.5 1.5 0 0 1 7 37.5v-5A1.5 1.5 0 0 1 8.5 31h31a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5",
    ],
  },
  {
    label: ["AI & Business", "Automation"],
    href: BRAND.serviceLinks.aiAutomation,
    viewBox: "31 0 450 512",
    paths: [
      "M426 199.937H301.37l97.74-177.708C404.607 12.232 397.374 0 385.965 0H205.978a15 15 0 0 0-14.126 9.955L91.874 289.892c-3.489 9.769 3.753 20.045 14.126 20.045h141.738l-36.453 184.086c-3.142 15.867 17.593 24.785 26.95 11.591l200-282c7.045-9.933-.058-23.677-12.235-23.677",
      "M167.872 479.709c8.124 1.625 16.026-3.644 17.651-11.767l21.998-110.001c1.625-8.123-3.644-16.026-11.767-17.65h-.001c-8.123-1.624-16.025 3.644-17.65 11.767l-21.998 110.001c-1.625 8.123 3.643 16.025 11.767 17.65",
      "M40.959 298.729c7.802 2.786 16.385-1.279 19.171-9.081l64.285-180c2.786-7.802-1.279-16.385-9.081-19.171s-16.385 1.279-19.171 9.081l-64.285 180c-2.786 7.802 1.279 16.385 9.081 19.171",
      "m441.332 7.774-55.001 100c-3.992 7.259-1.344 16.379 5.914 20.372 7.259 3.992 16.38 1.345 20.372-5.914l55.001-100c3.992-7.259 1.344-16.379-5.914-20.372-7.259-3.993-16.38-1.345-20.372 5.914",
      "M291.128 509.285c6.787 4.753 16.14 3.104 20.892-3.682l71.43-102.001c4.752-6.786 3.103-16.139-3.682-20.891l-.001-.001c-6.786-4.752-16.139-3.103-20.891 3.682l-71.43 102.001c-4.753 6.787-3.104 16.14 3.682 20.892",
      "m453.793 253.509-35.715 50.001c-4.815 6.741-3.254 16.109 3.487 20.924h.001c6.741 4.815 16.109 3.254 20.924-3.487l35.715-50.001c4.815-6.741 3.254-16.109-3.487-20.924h-.001c-6.741-4.816-16.109-3.255-20.924 3.487",
    ],
  },
  {
    label: ["Hosting &", "Maintenance"],
    href: BRAND.serviceLinks.websiteMaintenance,
    viewBox: "2 3 25.999 24.002",
    paths: [
      "M4 3 2 5l2 4 3 1 3.5 3.5 2-2L9 8 8 5zm18.066.01a6.15 6.15 0 0 0-4.603 1.799c-1.636 1.636-1.783 3.603-.969 5.455L4.88 21.879a3 3 0 0 0 0 4.242 3 3 0 0 0 4.242 0l11.615-11.615c1.851.813 3.82.666 5.455-.97a6.16 6.16 0 0 0 1.512-6.24l-3.705 3.708-3.201-.8-.8-3.202 3.706-3.705a6.2 6.2 0 0 0-1.637-.287m-1.545 14.627L16.758 21.4l4.818 4.82a2.662 2.662 0 1 0 3.766-3.765zM7 23a1 1 0 1 1 0 2 1 1 0 0 1 0-2",
    ],
  },
];

// Perlin noise luminance shimmer mask (exact match to visuvate.com)
const SHIMMER_DURATION = 12000 / 0.9;
const PERM = Array<number>(512);
for (let i = 0; i < 256; i++) PERM[i] = PERM[i + 256] = Math.floor(256 * Math.random());

const fade = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
const lerp = (t: number, a: number, b: number) => a + t * (b - a);
const grad = (hash: number, x: number, y: number) => {
  const h = hash & 15;
  const u = h < 8 ? x : y;
  const v = h < 4 ? y : h === 12 || h === 14 ? x : 0;
  return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
};

function perlin2d(x: number, y: number) {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);
  const u = fade(xf);
  const v = fade(yf);
  const aa = PERM[X] + Y;
  const ba = PERM[X + 1] + Y;
  return lerp(
    v,
    lerp(u, grad(PERM[aa], xf, yf), grad(PERM[ba], xf - 1, yf)),
    lerp(u, grad(PERM[aa + 1], xf, yf - 1), grad(PERM[ba + 1], xf - 1, yf - 1))
  );
}

let maskPromise: Promise<string> | null = null;
const INTERACT_EVENTS = ["pointermove", "pointerdown", "touchstart", "keydown"];
const maskWaiters: ((url: string) => void)[] = [];
let maskArmed = false;

function requestPerlinMask(cb: (url: string) => void) {
  if (maskPromise) {
    maskPromise.then(cb);
    return;
  }
  maskWaiters.push(cb);
  if (maskArmed) return;
  maskArmed = true;

  const generate = () => {
    for (const ev of INTERACT_EVENTS) window.removeEventListener(ev, generate);
    if (!maskPromise) {
      maskPromise = new Promise<string>((resolve) => {
        const tile = document.createElement("canvas");
        tile.width = tile.height = 1000;
        const tctx = tile.getContext("2d")!;
        const img = tctx.createImageData(1000, 1000);
        const data = img.data;
        for (let y = 0; y < 1000; y++) {
          for (let x = 0; x < 1000; x++) {
            const val = ((perlin2d(x / 48, y / 48) + 1) / 2) * 255;
            const idx = (x + 1000 * y) * 4;
            data[idx] = data[idx + 1] = data[idx + 2] = val;
            data[idx + 3] = 255;
          }
        }
        tctx.putImageData(img, 0, 0);

        const strip = document.createElement("canvas");
        strip.width = 3000;
        strip.height = 1000;
        const sctx = strip.getContext("2d")!;
        sctx.drawImage(tile, 0, 0);
        sctx.save();
        sctx.translate(2000, 0);
        sctx.scale(-1, 1);
        sctx.drawImage(tile, 0, 0);
        sctx.restore();
        sctx.drawImage(tile, 2000, 0);
        strip.toBlob((blob) => resolve(blob ? URL.createObjectURL(blob) : ""));
      });
    }
    maskPromise.then((url) => {
      for (const fn of maskWaiters) fn(url);
      maskWaiters.length = 0;
    });
  };

  for (const ev of INTERACT_EVENTS) {
    window.addEventListener(ev, generate, { once: true, passive: true });
  }
}

const DOT_PALETTES = {
  dark: ["rgb(0,153,255)", "rgb(255,255,255)", "rgb(54,54,54)", "rgb(34,34,34)"],
  light: ["rgb(0,153,255)", "rgb(0,0,0)", "rgb(171,171,171)", "rgb(216,216,216)"],
};

function DotShimmer({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const w = (canvas.width = parent.offsetWidth);
      const h = (canvas.height = parent.offsetHeight);
      ctx.clearRect(0, 0, w, h);
      const palette =
        DOT_PALETTES[
          document.documentElement.getAttribute("data-theme") === "light"
            ? "light"
            : "dark"
        ];
      for (let y = 0; y < h; y += 6) {
        for (let x = 0; x < w; x += 6) {
          const base = palette[Math.floor(Math.random() * palette.length)];
          const alpha = 1 - Math.pow(1 - Math.random(), 2);
          ctx.fillStyle = base.replace(")", `,${alpha})`);
          ctx.fillRect(x, y, 2, 2);
        }
      }
    };
    draw();

    let cancelled = false;
    requestPerlinMask((url) => {
      if (!cancelled && url) {
        canvas.style.maskImage = `url(${url})`;
        canvas.style.webkitMaskImage = `url(${url})`;
      }
    });

    const ro = new ResizeObserver(draw);
    ro.observe(parent);
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => {
      cancelled = true;
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden={true}
      className={`vv-shimmer-mask pointer-events-none absolute inset-0 ${className}`}
    >
      <canvas
        ref={ref}
        className="vv-shimmer size-full"
        style={{ animationDuration: `${SHIMMER_DURATION}ms` }}
      />
    </div>
  );
}

const PLATFORMS = [
  { name: "Next.js", src: "/simpleicons/nextdotjs.svg" },
  { name: "React", src: "/simpleicons/react.svg" },
  { name: "Shopify", src: "/simpleicons/shopify.svg" },
  { name: "GitHub", src: "/simpleicons/github.svg" },
  { name: "WordPress", src: "/simpleicons/wordpress.svg" },
  { name: "Webflow", src: "/simpleicons/webflow.svg" },
  { name: "Figma", src: "/simpleicons/figma.svg" },
  { name: "Google Analytics", src: "/simpleicons/googleanalytics.svg" },
];

export default function ServicesSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set("#services-heading", { autoAlpha: 0 });
        let split: SplitText | null = null;
        document.fonts.ready.then(() => {
          split = SplitText.create("#services-heading", {
            type: "chars",
            aria: "auto",
            tag: "span",
          });
          document
            .querySelector("#services-heading")
            ?.setAttribute("aria-label", "Build. Attract. Convert. Scale.");
          gsap.set("#services-heading", { autoAlpha: 1 });
          gsap.from(split.chars, {
            opacity: 0,
            yPercent: 45,
            filter: "blur(7px)",
            duration: 0.7,
            stagger: 0.017,
            ease: "power2.out",
            clearProps: "filter",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 70%",
              once: true,
            },
            onComplete: () => split?.revert(),
          });
        });

        gsap.from(".svc-card", {
          opacity: 0,
          y: 22,
          duration: 0.6,
          stagger: 0.035,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".svc-grid",
            start: "top 85%",
            once: true,
          },
        });

        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby="services-heading"
      data-scroll-theme="invert"
      className="bg-bg py-[clamp(80px,10vw,136px)]"
    >
      <div className="mx-auto max-w-[1380px] px-6 md:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-10">
          <h2
            id="services-heading"
            className="font-display text-[clamp(38px,4.6vw,64px)] leading-[1] font-medium tracking-h1"
          >
            Build. Attract.
            <br />
            Convert. Scale.
          </h2>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/services"
              className="inline-flex items-center rounded-full border border-transparent bg-fg px-[15px] py-[9px] text-[14px] leading-none font-medium text-bg transition-colors hover:bg-fg-strong"
            >
              <RollText text="View all services" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center rounded-full border border-transparent bg-fg/15 px-[15px] py-[9px] text-[14px] leading-none font-medium transition-colors hover:bg-fg/25"
            >
              <RollText text="Start a project" />
            </Link>
          </div>
        </div>

        <ul className="svc-grid mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {SERVICE_ITEMS.map((svc) => {
            const fullName = svc.label.join(" ");
            return (
              <li key={fullName}>
                <Link
                  href={svc.href}
                  className="svc-card group group/cell relative grid aspect-square place-items-center overflow-hidden rounded-[12px] border border-line px-3 text-center transition-colors duration-300 ease-brand"
                >
                  <DotShimmer />
                  <BorderShine />
                  <div className="relative flex flex-col items-center gap-[21px]">
                    <svg
                      aria-hidden={true}
                      viewBox={svc.viewBox}
                      className="size-7 shrink-0 text-fg"
                      fill="currentColor"
                    >
                      {svc.paths.map((d) => (
                        <path key={d} d={d} />
                      ))}
                    </svg>
                    <span className="text-[16px] leading-[21px] text-fg-dim transition-colors duration-300 ease-brand group-hover/cell:text-fg">
                      {svc.label[0]}
                      <br />
                      {svc.label[1]}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="relative isolate min-h-[294px] overflow-hidden rounded-[12px] p-8 md:p-[45px]">
            <video
              ref={videoRef}
              poster="/platform-starfield.jpg"
              muted
              loop
              playsInline
              preload="none"
              aria-hidden={true}
              tabIndex={-1}
              className="absolute inset-0 -z-10 size-full object-cover"
            >
              <source src="/platform-starfield.mp4" type="video/mp4" />
            </video>
            <h3 className="font-display text-[clamp(28px,2.6vw,36px)] leading-[1.1] font-medium tracking-h2 text-white">
              The right technology
              <br />
              matters.
            </h3>
            <p className="mt-3 max-w-[568px] text-lead leading-[1.6] text-white/75">
              We choose technology that{" "}
              <span className="text-white">supports your growth,</span> improves
              performance and makes your business easier to manage.
            </p>
            <Link
              href="/works"
              className="mt-5 inline-flex items-center rounded-[8px] bg-white/20 px-[15px] py-[10px] text-[14px] leading-none font-medium text-white transition-colors hover:bg-white/30"
            >
              <RollText text="See our work" />
            </Link>
          </div>

          <ul className="grid grid-cols-4 grid-rows-2 gap-px overflow-hidden rounded-[12px] border border-line bg-line sm:min-h-[294px]">
            {PLATFORMS.map((p) => (
              <li
                key={p.name}
                className="group/cell relative grid aspect-square place-items-center bg-bg sm:aspect-auto"
              >
                <DotShimmer />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.src}
                  alt={p.name}
                  className="vv-platform-logo relative size-[30px] object-contain opacity-75 transition-opacity duration-500 ease-brand group-hover/cell:opacity-100 sm:size-[42px]"
                  loading="lazy"
                  decoding="async"
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

