"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [revealed, setRevealed] = useState(false);

  // Coordinate clean entrance with PreloaderProV2 without blocking initial visibility
  useEffect(() => {
    document.documentElement.removeAttribute("data-intro");

    const reveal = () => {
      setRevealed(true);
      document.documentElement.setAttribute("data-hero-ready", "");
      window.dispatchEvent(new Event("vv:hero-ready"));
    };

    if (
      document.documentElement.hasAttribute("data-preloader-done") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      reveal();
      return;
    }

    window.addEventListener("vv:preloader-done", reveal, { once: true });
    const fallback = window.setTimeout(reveal, 5200);
    return () => {
      window.removeEventListener("vv:preloader-done", reveal);
      window.clearTimeout(fallback);
    };
  }, []);

  // Play video only while hero is inside viewport and reduced-motion is not enabled
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = true;

    const syncPlayback = () => {
      if (mq.matches || !inView) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              inView = entry.isIntersecting;
              syncPlayback();
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(section);

    mq.addEventListener("change", syncPlayback);
    syncPlayback();

    return () => {
      io?.disconnect();
      mq.removeEventListener("change", syncPlayback);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-labelledby="hero-heading"
      className="hh-stage"
      data-revealed={revealed}
    >
      {/* Background Video + Contrast Overlay */}
      <div className="hh-video-wrap" aria-hidden="true">
        <video
          ref={videoRef}
          className="hh-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/hero/cornerstone-hero-poster.jpg"
        >
          <source src="/hero/cornerstone-hero-desktop.mp4" type="video/mp4" />
        </video>
        <div className="hh-video-overlay" />
      </div>

      {/* Centered Editorial Copy & CTA Buttons */}
      <div className="hh-content">
        <div className="hh-heading-wrap">
          <h1 id="hero-heading" className="hh-heading">
            <span className="hh-line">Design that powers</span>{" "}
            <span className="hh-line">scaling brands</span>
          </h1>
        </div>

        <div className="hh-subtext-wrap">
          <p className="hh-sub">
            Cornerstone Digital is the premier creative studio delivering bespoke
            brand and web design for ambitious teams ready to scale.
          </p>
        </div>

        <div className="hh-ctas">
          <Link href="/#pricing" className="hh-button hh-button-primary">
            <span className="hh-button-bg" aria-hidden="true" />
            <span className="hh-button-txt">Explore plans</span>
          </Link>
          <Link href="/works" className="hh-button hh-button-secondary">
            <span className="hh-button-bg" aria-hidden="true" />
            <span className="hh-button-txt">Our work</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
