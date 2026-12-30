"use client";

import type { MutableRefObject, RefObject } from "react";
import { useEffect, useRef } from "react";
import gsap from "gsap";

const TICK_COUNT = 65;
const SCROLL_AMP = 0.6;
const SCROLL_SPREAD = 0.035;
const VELOCITY_BOOST = 1;
const HOVER_AMP = 1.2;
const HOVER_SPREAD = 0.06;
const IDLE_DELAY_SEC = 1.2;
const SNAP_THRESHOLD = 0.3;
const LABEL_PUSH_PX = 14;

const gauss = (x: number, sigma: number) =>
  Math.exp(-(x * x) / (2 * sigma * sigma));

export interface ScrollRulerProps {
  sectionRef: RefObject<HTMLElement | null>;
  labels: string[];
  progressRef?: MutableRefObject<number>;
  activeRef?: MutableRefObject<number>;
  className?: string;
}

export default function ScrollRuler({
  sectionRef,
  labels,
  progressRef,
  activeRef,
  className,
}: ScrollRulerProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const labelsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const list = listRef.current;
    const labelWrap = labelsRef.current;
    const section = sectionRef.current;
    if (!root || !list || !labelWrap || !section) return;

    const ticks = Array.from(list.children) as HTMLElement[];
    const labelNodes = Array.from(labelWrap.children) as HTMLElement[];
    const scaleSetters = ticks.map((t) => gsap.quickSetter(t, "scaleX"));
    const normTickPos = ticks.map((_, i) => i / (TICK_COUNT - 1));
    const tickStates = ticks.map(() => "");
    const tickScales = ticks.map(() => 0);

    const stopFracs = labels.map((_, i) =>
      labels.length > 1 ? i / (labels.length - 1) : 0
    );
    const stopTickIndices = stopFracs.map((f) => Math.round(f * (TICK_COUNT - 1)));
    const labelMeta = labelNodes.map((element, i) => ({
      element,
      tickIndex: stopTickIndices[i],
      tickWidth: 0,
      push: 0,
      setX: gsap.quickSetter(element, "x", "px"),
    }));

    let sectionTop = 0;
    let scrollSpan = 1;
    let lastScrollY = window.scrollY;
    let velSmooth = 0;
    let lastTickIdx: number | null = null;
    let lastActiveLabel: number | null = null;
    let hoverNormY = 0.5;
    let hoverTarget = 0;
    let hoverSmooth = 0;
    let lastActiveTime = 0;
    let lastIdleAttr = "";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const measure = () => {
      sectionTop = section.getBoundingClientRect().top + window.scrollY;
      scrollSpan = Math.max(section.offsetHeight - window.innerHeight, 1);

      ticks.forEach((tick, i) => {
        let size = i % 5 === 0 ? "mid" : "minor";
        if (stopTickIndices.includes(i)) size = "major";
        tick.setAttribute("data-scroll-ruler-size", size);
      });

      let prevBottom = -Infinity;
      labelMeta.forEach((item) => {
        const tick = ticks[item.tickIndex];
        if (!tick) return;
        const midY = tick.offsetTop + tick.offsetHeight / 2;
        item.element.hidden = false;
        item.tickWidth = tick.offsetWidth;
        if (midY - prevBottom < item.element.offsetHeight * 1.1) {
          item.element.hidden = true;
          return;
        }
        prevBottom = midY;
        gsap.set(item.element, { y: midY, yPercent: -50 });
      });

      lastTickIdx = null;
    };

    const scrollToStop = (idx: number) => {
      window.scrollTo({
        top: sectionTop + stopFracs[idx] * scrollSpan,
        behavior: reduced ? "auto" : "smooth",
      });
    };

    const findNearestStop = (frac: number) => {
      let nearest = 0;
      const halfStep = 0.5 / Math.max(labels.length - 1, 1);
      stopFracs.forEach((f, i) => {
        if (frac >= f - halfStep) nearest = i;
      });
      return nearest;
    };

    let visible = true;
    const onTick = (timeSec: number) => {
      const dr = Math.min(gsap.ticker.deltaRatio(60), 3);
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      if (!visible) return;

      const vel = reduced
        ? 0
        : Math.min(Math.abs(dy) / window.innerHeight / dr / 0.04, 1);
      velSmooth += (vel - velSmooth) * Math.min((vel > velSmooth ? 0.3 : 0.05) * dr, 1);

      const rawFrac = (y - sectionTop) / scrollSpan;
      const inside = rawFrac >= -0.002 && rawFrac <= 1.002;
      const curFrac = progressRef && inside ? progressRef.current : rawFrac;
      const clampedFrac = gsap.utils.clamp(0, 1, curFrac);
      const inRange = (curFrac >= 0 && curFrac <= 1) || (!!progressRef && inside);

      hoverSmooth += (hoverTarget - hoverSmooth) * Math.min(0.15 * dr, 1);

      const amp = SCROLL_AMP * (1 + VELOCITY_BOOST * velSmooth);
      const spread = SCROLL_SPREAD * (1 + VELOCITY_BOOST * 0.8 * velSmooth);
      const lerpFactor = reduced ? 1 : Math.min(0.2 * dr, 1);

      for (let i = 0; i < TICK_COUNT; i++) {
        let boost = amp * gauss(normTickPos[i] - clampedFrac, spread);
        if (HOVER_AMP > 0) {
          boost += HOVER_AMP * hoverSmooth * gauss(normTickPos[i] - hoverNormY, HOVER_SPREAD);
        }
        tickScales[i] += (boost - tickScales[i]) * lerpFactor;
        scaleSetters[i](1 + tickScales[i]);
      }

      const currentTickIdx = inRange ? Math.round(clampedFrac * (TICK_COUNT - 1)) : -1;
      if (currentTickIdx !== lastTickIdx) {
        lastTickIdx = currentTickIdx;
        ticks.forEach((tick, i) => {
          let st = "upcoming";
          if (i === lastTickIdx) st = "current";
          else if (curFrac > 0 && normTickPos[i] <= clampedFrac) st = "passed";
          if (tickStates[i] !== st) {
            tickStates[i] = st;
            tick.setAttribute("data-scroll-ruler-status", st);
          }
        });
      }

      const labelFloat = clampedFrac * Math.max(labels.length - 1, 0);
      const rounded = Math.round(labelFloat);
      const snapped =
        Math.abs(labelFloat - rounded) < SNAP_THRESHOLD ||
        lastActiveLabel === null ||
        lastActiveLabel < 0
          ? rounded
          : lastActiveLabel;
      const nextActive = inRange
        ? activeRef && activeRef.current >= 0
          ? activeRef.current
          : snapped
        : -1;

      if (nextActive !== lastActiveLabel) {
        lastActiveLabel = nextActive;
        labelMeta.forEach((item, i) => {
          item.element.setAttribute(
            "data-scroll-ruler-status",
            i === lastActiveLabel ? "active" : "inactive"
          );
        });
      }

      const labelLerp = reduced ? 1 : Math.min(0.05 * dr, 1);
      labelMeta.forEach((item, i) => {
        item.push += (Number(i === lastActiveLabel) - item.push) * labelLerp;
        item.setX(tickScales[item.tickIndex] * item.tickWidth + item.push * LABEL_PUSH_PX);
      });

      if (velSmooth > 0.02 || hoverSmooth > 0.1 || root.matches(":focus-within")) {
        lastActiveTime = timeSec;
      }

      const status = timeSec - lastActiveTime < IDLE_DELAY_SEC ? "active" : "idle";
      if (status !== lastIdleAttr) {
        lastIdleAttr = status;
        root.setAttribute("data-scroll-ruler-status", status);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = list.getBoundingClientRect();
      const proxSpan = rect.height * 0.25;
      const dx = Math.max(e.clientX - rect.left - root.offsetWidth * 0.5, 0);
      hoverTarget = gsap.utils.clamp(0, 1, 1 - dx / proxSpan);
      hoverNormY = (e.clientY - rect.top) / rect.height;
    };

    const onPointerLeaveDoc = () => {
      hoverTarget = 0;
    };

    const onRulerClick = (e: MouseEvent) => {
      const rect = list.getBoundingClientRect();
      scrollToStop(findNearestStop(gsap.utils.clamp(0, 1, (e.clientY - rect.top) / rect.height)));
    };

    const labelCleanup = labelMeta.map((item, idx) => {
      const fn = (e: MouseEvent) => {
        e.stopPropagation();
        scrollToStop(idx);
      };
      item.element.addEventListener("click", fn);
      return () => item.element.removeEventListener("click", fn);
    });

    window.addEventListener("pointermove", onPointerMove);
    document.documentElement.addEventListener("pointerleave", onPointerLeaveDoc);
    root.addEventListener("click", onRulerClick);

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measure, 100);
    });
    ro.observe(document.body);
    ro.observe(root);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(section);

    measure();
    gsap.ticker.add(onTick);

    return () => {
      gsap.ticker.remove(onTick);
      io.disconnect();
      clearTimeout(resizeTimer);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeaveDoc);
      root.removeEventListener("click", onRulerClick);
      labelCleanup.forEach((fn) => fn());
    };
  }, [sectionRef, labels, progressRef, activeRef]);

  return (
    <nav
      ref={rootRef}
      aria-label="Selected work index"
      className={`scroll-ruler ${className ?? ""}`}
      data-scroll-ruler-status="idle"
    >
      <div ref={listRef} className="scroll-ruler__list" aria-hidden="true">
        {Array.from({ length: TICK_COUNT }, (_, i) => (
          <div key={i} className="scroll-ruler__tick" />
        ))}
      </div>
      <div ref={labelsRef} className="scroll-ruler__labels">
        {labels.map((label) => (
          <button key={label} type="button" className="scroll-ruler__label">
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}

