"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { lockScroll, unlockScroll } from "@/lib/lenis";

export type PreloaderStyle =
  | "circle"
  | "horizontal"
  | "deck"
  | "columns"
  | "assemble"
  | "drop";

export type PreloaderReveal = "sheet" | "mosaic";

export interface PreloaderSlide {
  src: string;
  alt?: string;
}

export interface PreloaderProV2Props {
  slides?: PreloaderSlide[];
  heroSlot?: number;
  styleMode?: PreloaderStyle;
  reveal?: PreloaderReveal;
  duration?: number;
  openingKind?: "text" | "logo";
  openingText?: string;
  openingLogoUrl?: string;
  openingLogoWidth?: number;
  color?: string;
  backdrop?: string;
  rail?: {
    width: number;
    height: number;
    curve: number;
    direction: "left" | "right";
  };
  showMenu?: boolean;
  layer?: number;
}

const DEFAULT_RAIL = {
  width: 180,
  height: 240,
  curve: 0.35,
  direction: "left" as const,
};

const DEFAULT_SLIDES: PreloaderSlide[] = [
  { src: "/media/aeaf4dbdbfdfc4ba27dc9ab850ecc069.jpg", alt: "Ardor" },
  { src: "/media/54f06e115564feee03cc900ead225dd7.jpg", alt: "4Dolfins" },
  { src: "/media/6c273acf295ebe4fcd8cfcb2a86bda56.jpg", alt: "Lasada Pippen" },
  { src: "/media/1f86edb223f61286936b085b42edc107.jpg", alt: "Tarn" },
  { src: "/media/fa6a9d8c4c3126f5ceb10e26d0d16805.jpg", alt: "Averleigh" },
  { src: "/media/ae4d73e3a7d806960f421c98e525ac2a.jpg", alt: "Horizone" },
  { src: "/media/43a45f30543208de53ade25795bdc673.jpg", alt: "Alvara House" },
  { src: "/media/f23aef1579afdfca8471ccc112558b8c.jpg", alt: "Aveline Dental" },
];

const FALLBACK_COLORS = [
  "#c9b8a3",
  "#8fa79b",
  "#a7a1c4",
  "#d0b48a",
  "#b98f93",
  "#8ea4bd",
  "#a6b48c",
  "#c7a78e",
];

const STYLE_OPTIONS: { value: PreloaderStyle; label: string }[] = [
  { value: "circle", label: "Circle" },
  { value: "horizontal", label: "Horizontal" },
  { value: "deck", label: "Deck Deal" },
  { value: "columns", label: "Columns" },
  { value: "assemble", label: "Assemble" },
  { value: "drop", label: "Photo Drop" },
];

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut5 = (t: number) => 1 - (1 - t) ** 5;
const easeOut3 = (t: number) => 1 - (1 - t) ** 3;
const easeInOut4 = (t: number) =>
  t < 0.5 ? 8 * t * t * t * t : 1 - (-2 * t + 2) ** 4 / 2;

function parseRgb(color: string): [number, number, number] {
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((color || "").trim());
  if (!hex) {
    const rgb = /rgba?\(([^)]+)\)/i.exec(color || "");
    if (rgb) {
      const parts = rgb[1].split(",").map((n) => parseFloat(n));
      return [(parts[0] || 0) / 255, (parts[1] || 0) / 255, (parts[2] || 0) / 255];
    }
    return [0.067, 0.067, 0.063];
  }
  let raw = hex[1];
  if (raw.length === 3) {
    raw = raw
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const num = parseInt(raw, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

const FALLBACK_RGBS = FALLBACK_COLORS.map(parseRgb);

const VERTEX_SHADER = `
attribute vec2 aUv;
uniform vec2 uView;
uniform vec2 uMid;
uniform vec2 uDim;
uniform float uTurn;
uniform float uArc;
uniform vec2 uDrag;
uniform float uBillow;
uniform float uClock;
uniform vec2 uHand;
uniform vec2 uFlow;
uniform float uCloth;
uniform float uReach;
varying vec2 vUv;
varying vec2 vPos;
varying float vFold;
void main() {
  vec2 q = aUv - 0.5;
  vec2 p = q * uDim;
  p.y += uArc * q.x * q.x * 4.0;
  float rim = dot(q, q) * 2.0;
  p -= uDrag * rim;
  p += vec2(sin(q.y * 4.2 + uClock * 2.3), cos(q.x * 3.6 + uClock * 1.9)) * uBillow * rim;
  vec2 shape = vec2(uDim.x / max(uDim.y, 1.0), 1.0);
  vec2 d = (aUv - uHand) * shape;
  float fall = exp(-dot(d, d) / max(uReach * uReach, 1e-4));
  vec2 b = smoothstep(0.0, 0.07, aUv) * smoothstep(0.0, 0.07, 1.0 - aUv);
  float pin = b.x * b.y;
  float pace = min(1.0, length(uFlow) * 9.0);
  p += uFlow * uDim * fall * uCloth * pin;
  vec2 dn = length(d) > 1e-4 ? normalize(d) : vec2(0.0);
  vec2 fn = length(uFlow) > 1e-5 ? normalize(uFlow) : vec2(0.0);
  float wrinkle = sin(dot(d, fn) * 34.0 - uClock * 5.5) * fall * pace * pin;
  p += fn * wrinkle * uDim.y * 0.012 * uCloth;
  vFold = (dot(dn, fn) * fall * pace + wrinkle * 0.7) * uCloth * pin;
  float c = cos(uTurn);
  float s = sin(uTurn);
  vec2 w = vec2(c * p.x - s * p.y, s * p.x + c * p.y) + uMid;
  vec2 clip = w / uView * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  vUv = aUv;
  vPos = q * uDim;
}`;

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTex;
uniform float uHasTex;
uniform vec3 uTint;
uniform vec2 uBox;
uniform vec2 uTexDim;
uniform float uRound;
uniform float uFade;
uniform float uTiles;
uniform float uTileRows;
varying vec2 vUv;
varying vec2 vPos;
varying float vFold;
float grainAt(vec2 v) { return fract(sin(dot(v, vec2(27.17, 311.7))) * 43758.5453); }
void main() {
  vec2 hs = uBox * 0.5 - uRound;
  vec2 e = abs(vPos) - hs;
  float dist = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - uRound;
  float cover = clamp(0.5 - dist, 0.0, 1.0);
  float ra = uBox.x / max(uBox.y, 1.0);
  float ta = uTexDim.x / max(uTexDim.y, 1.0);
  vec2 sc = ra > ta ? vec2(1.0, ta / ra) : vec2(ra / ta, 1.0);
  vec2 uv = (vUv - 0.5) * sc + 0.5;
  vec3 col = uHasTex > 0.5 ? texture2D(uTex, uv).rgb : uTint * (0.82 + 0.3 * (1.0 - vUv.y));
  if (uTiles >= 0.0) {
    vec2 n = vec2(max(1.0, floor(uTileRows * ra + 0.5)), uTileRows);
    vec2 cell = floor(vUv * n);
    vec2 local = fract(vUv * n);
    vec2 centre = ((cell + 0.5) / n - 0.5) * vec2(ra, 1.0);
    float lag = length(centre) / length(vec2(ra, 1.0) * 0.5) * 0.62 + grainAt(cell) * 0.23;
    float k = clamp((uTiles - lag) / 0.15, 0.0, 1.0);
    vec2 m = abs(local - 0.5);
    cover *= step(max(m.x, m.y), 0.52 * k);
    col = mix(col, vec3(1.0), (1.0 - k) * step(0.001, k) * 0.3);
  }
  col *= 1.0 + vFold * 0.42;
  float a = cover * uFade;
  gl_FragColor = vec4(col * a, a);
}`;

interface CardDraw {
  slot: number;
  lead: boolean;
  solid?: [number, number, number];
  x: number;
  y: number;
  w: number;
  h: number;
  turn?: number;
  arc?: number;
  drag?: [number, number];
  billow?: number;
  round?: number;
  fade?: number;
  tiles?: number;
}

const ICON_STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.3,
  strokeLinejoin: "round" as const,
};

function StyleIcon({ style }: { style: PreloaderStyle }) {
  const rect = (
    x: number,
    y: number,
    w: number,
    h: number,
    rot = 0,
    key: string | number
  ) => (
    <rect
      key={key}
      x={x}
      y={y}
      width={w}
      height={h}
      rx={0.8}
      transform={rot ? `rotate(${rot} ${x + w / 2} ${y + h / 2})` : undefined}
      {...ICON_STROKE}
    />
  );

  let shapes;
  if (style === "circle") {
    shapes = [0, 1, 2, 3, 4, 5].map((i) => {
      const ang = (i / 6) * Math.PI * 2 - Math.PI / 2;
      return (
        <circle
          key={i}
          cx={8 + Math.cos(ang) * 5.2}
          cy={8 + Math.sin(ang) * 5.2}
          r={1.5}
          fill="currentColor"
        />
      );
    });
  } else if (style === "horizontal") {
    shapes = [rect(1, 6, 4, 5, -8, 1), rect(6, 5, 4, 5, 0, 2), rect(11, 6, 4, 5, 8, 3)];
  } else if (style === "deck") {
    shapes = [
      rect(4, 3, 7, 9, -10, 1),
      rect(5, 3, 7, 9, 6, 2),
      rect(4.5, 4, 7, 9, 0, 3),
    ];
  } else if (style === "columns") {
    shapes = [
      rect(2, 1, 3, 7, 0, 1),
      rect(2, 9.5, 3, 5.5, 0, 2),
      rect(6.5, 3.5, 3, 9, 0, 3),
      rect(11, 1, 3, 5.5, 0, 4),
      rect(11, 8, 3, 7, 0, 5),
    ];
  } else if (style === "assemble") {
    shapes = [0, 1, 2].flatMap((c) =>
      [0, 1].map((r) => rect(1.5 + c * 4.6, 3 + r * 5.2, 3.6, 4.2, 0, `${c}${r}`))
    );
  } else {
    shapes = [
      rect(1.5, 2.5, 7, 9, -12, 1),
      rect(7, 4.5, 7, 9, 10, 2),
      <rect
        key={3}
        x={8.6}
        y={6}
        width={3.8}
        height={4}
        transform="rotate(10 10.5 9)"
        fill="currentColor"
        opacity={0.5}
      />,
    ];
  }

  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden={true} style={{ display: "block" }}>
      {shapes}
    </svg>
  );
}

function IntroStyleMenu({
  value,
  ready,
  onPick,
}: {
  value: PreloaderStyle;
  ready: boolean;
  onPick: (next: PreloaderStyle) => void;
}) {
  const [open, setOpen] = useState(false);
  const [focusIdx, setFocusIdx] = useState(0);
  const [hoverIdx, setHoverIdx] = useState(-1);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();
  const activeOpt = STYLE_OPTIONS.find((o) => o.value === value) ?? STYLE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (!ready) setOpen(false);
  }, [ready]);

  const pick = (v: PreloaderStyle) => {
    setOpen(false);
    onPick(v);
  };

  return (
    <div
      ref={wrapRef}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          return;
        }
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          if (!open) {
            setOpen(true);
            setFocusIdx(STYLE_OPTIONS.findIndex((o) => o.value === value));
            return;
          }
          const delta = e.key === "ArrowDown" ? 1 : -1;
          setFocusIdx((i) => (i + delta + STYLE_OPTIONS.length) % STYLE_OPTIONS.length);
        }
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (open) {
            pick(STYLE_OPTIONS[focusIdx].value);
          } else {
            setOpen(true);
            setFocusIdx(STYLE_OPTIONS.findIndex((o) => o.value === value));
          }
        }
      }}
      style={{
        position: "fixed",
        right: 16,
        bottom: 16,
        zIndex: 180,
        color: "#f3efe8",
        font: "500 13px/1 var(--font-geist), Inter, system-ui, sans-serif",
        opacity: ready ? 1 : 0,
        transform: ready ? "translateY(0)" : "translateY(8px)",
        transition:
          "opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1), transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
        pointerEvents: ready ? "auto" : "none",
      }}
    >
      <div
        id={listboxId}
        role="listbox"
        aria-label="Preloader style"
        aria-activedescendant={open ? `${listboxId}-${focusIdx}` : undefined}
        style={{
          position: "absolute",
          right: 0,
          bottom: 48,
          width: 216,
          padding: 6,
          borderRadius: 16,
          background: "rgba(18, 18, 18, 0.85)",
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
          backdropFilter: "blur(18px) saturate(140%)",
          WebkitBackdropFilter: "blur(18px) saturate(140%)",
          transformOrigin: "bottom right",
          opacity: open ? 1 : 0,
          transform: open ? "translateY(0) scale(1)" : "translateY(6px) scale(0.97)",
          transition:
            "opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1), transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)",
          pointerEvents: open ? "auto" : "none",
        }}
      >
        {STYLE_OPTIONS.map((opt, idx) => {
          const selected = opt.value === value;
          const highlighted = hoverIdx === idx || (hoverIdx < 0 && focusIdx === idx && open);
          return (
            <div
              key={opt.value}
              id={`${listboxId}-${idx}`}
              role="option"
              aria-selected={selected}
              onPointerEnter={() => setHoverIdx(idx)}
              onPointerLeave={() => setHoverIdx(-1)}
              onClick={() => pick(opt.value)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                height: 38,
                padding: "0 10px 0 6px",
                borderRadius: 10,
                cursor: "pointer",
                background: highlighted ? "rgba(255,255,255,0.08)" : "transparent",
                transition: "background 0.2s ease",
              }}
            >
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  display: "grid",
                  placeItems: "center",
                  background: selected
                    ? "rgba(255,255,255,0.14)"
                    : "rgba(255,255,255,0.05)",
                  opacity: selected || highlighted ? 1 : 0.7,
                }}
              >
                <StyleIcon style={opt.value} />
              </span>
              <span style={{ flex: 1, opacity: selected || highlighted ? 1 : 0.78 }}>
                {opt.label}
              </span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                aria-hidden={true}
                style={{ opacity: selected ? 0.9 : 0 }}
              >
                <path
                  d="M2.5 6.2 L5 8.6 L9.5 3.6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => {
          setOpen((o) => !o);
          setFocusIdx(STYLE_OPTIONS.findIndex((o) => o.value === value));
        }}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          height: 40,
          padding: "0 12px 0 6px",
          borderRadius: 14,
          background: "rgba(18, 18, 18, 0.85)",
          border: "1px solid rgba(255,255,255,0.12)",
          boxShadow: open
            ? "0 14px 40px rgba(0,0,0,0.4)"
            : "0 10px 30px rgba(0,0,0,0.3)",
          backdropFilter: "blur(14px) saturate(140%)",
          WebkitBackdropFilter: "blur(14px) saturate(140%)",
          color: "inherit",
          font: "inherit",
          cursor: "pointer",
        }}
      >
        <span
          style={{
            width: 28,
            height: 28,
            borderRadius: 9,
            background: "rgba(255,255,255,0.1)",
            display: "grid",
            placeItems: "center",
          }}
        >
          <StyleIcon style={activeOpt.value} />
        </span>
        <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 3 }}>
          <span
            style={{
              fontSize: 9,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              opacity: 0.5,
            }}
          >
            Intro
          </span>
          <span>{activeOpt.label}</span>
        </span>
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          aria-hidden={true}
          style={{
            marginLeft: 6,
            opacity: 0.6,
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <path
            d="M2 6.5 L5 3.5 L8 6.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}

function signalPreloaderDone() {
  if (typeof document === "undefined") return;
  if (!document.documentElement.hasAttribute("data-preloader-done")) {
    document.documentElement.setAttribute("data-preloader-done", "true");
    window.dispatchEvent(new Event("vv:preloader-done"));
  }
}

export default function PreloaderProV2({
  slides = DEFAULT_SLIDES,
  heroSlot = 1,
  styleMode = "circle",
  reveal = "sheet",
  duration = 4.2,
  openingKind = "text",
  openingText = "Cornerstone Digital",
  openingLogoUrl = "",
  openingLogoWidth = 160,
  color = "#f3efe8",
  backdrop = "#111110",
  rail = DEFAULT_RAIL,
  showMenu = false,
  layer = 9000,
}: PreloaderProV2Props) {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const openingRef = useRef<HTMLDivElement | null>(null);

  const [activeStyle, setActiveStyle] = useState<PreloaderStyle>(styleMode);
  const [activeReveal, setActiveReveal] = useState<PreloaderReveal>(reveal);
  const [menuVisible, setMenuVisible] = useState(showMenu);
  const [runId, setRunId] = useState(0);
  const [done, setDone] = useState(() => !isHome);

  // Ensure non-homepage loads immediately mark the preloader as done without locking scroll
  useEffect(() => {
    if (!isHome) {
      signalPreloaderDone();
      setDone(true);
    }
  }, [isHome]);

  // Allow URL query override (?preloader=horizontal|deck|columns|assemble|drop|circle&reveal=mosaic&preloader-menu=1)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const qStyle = params.get("preloader") as PreloaderStyle | null;
      if (
        qStyle &&
        ["circle", "horizontal", "deck", "columns", "assemble", "drop"].includes(qStyle)
      ) {
        setActiveStyle(qStyle);
      }
      const qReveal = params.get("reveal") as PreloaderReveal | null;
      if (qReveal === "sheet" || qReveal === "mosaic") {
        setActiveReveal(qReveal);
      }
      if (params.get("preloader-menu") === "1") {
        setMenuVisible(true);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (done || !isHome) return;

    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      signalPreloaderDone();
      setDone(true);
      return;
    }

    const overlay = overlayRef.current;
    const canvas = canvasRef.current;
    const openingEl = openingRef.current;
    if (!overlay || !canvas || !openingEl) {
      signalPreloaderDone();
      setDone(true);
      return;
    }

    const heroIdx = Math.max(0, Math.min(slides.length - 1, heroSlot - 1));
    const prevOverflow = document.documentElement.style.overflow;
    let locked = true;
    document.documentElement.style.overflow = "hidden";
    lockScroll();
    try {
      window.scrollTo(0, 0);
    } catch {}

    const releaseScroll = () => {
      if (!locked) return;
      locked = false;
      document.documentElement.style.overflow = prevOverflow;
      unlockScroll();
    };

    const gl = canvas.getContext("webgl", {
      premultipliedAlpha: true,
      antialias: true,
      alpha: true,
    });

    if (!gl) {
      // Graceful non-WebGL fallback
      const t = window.setTimeout(() => {
        releaseScroll();
        signalPreloaderDone();
        setDone(true);
      }, 650);
      return () => {
        window.clearTimeout(t);
        releaseScroll();
      };
    }

    const compile = (type: number, source: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      releaseScroll();
      signalPreloaderDone();
      setDone(true);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      releaseScroll();
      signalPreloaderDone();
      setDone(true);
      return;
    }

    gl.useProgram(program);

    const uniformNames = [
      "uView",
      "uMid",
      "uDim",
      "uTurn",
      "uArc",
      "uDrag",
      "uBillow",
      "uClock",
      "uHand",
      "uFlow",
      "uCloth",
      "uReach",
      "uBox",
      "uTex",
      "uHasTex",
      "uTint",
      "uTexDim",
      "uRound",
      "uFade",
      "uTiles",
      "uTileRows",
    ] as const;

    const loc = {} as Record<(typeof uniformNames)[number], WebGLUniformLocation | null>;
    for (const name of uniformNames) {
      loc[name] = gl.getUniformLocation(program, name);
    }

    // 36 x 36 subdivided quad mesh (1,369 vertices, 2,592 triangles)
    const uvs: number[] = [];
    for (let r = 0; r <= 36; r++) {
      for (let c = 0; c <= 36; c++) {
        uvs.push(c / 36, r / 36);
      }
    }
    const indices: number[] = [];
    for (let r = 0; r < 36; r++) {
      for (let c = 0; c < 36; c++) {
        const n = r * 37 + c;
        indices.push(n, n + 1, n + 37, n + 1, n + 38, n + 37);
      }
    }

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);

    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const aUv = gl.getAttribLocation(program, "aUv");
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(loc.uTex, 0);

    interface TexRec {
      glTex: WebGLTexture | null;
      w: number;
      h: number;
      ready: boolean;
    }

    const textures = new Map<string, TexRec>();
    let pendingLoads = 0;
    let alive = true;

    const loadTex = (src: string) => {
      if (!src || textures.has(src)) return;
      const rec: TexRec = { glTex: null, w: 1, h: 1, ready: false };
      textures.set(src, rec);
      pendingLoads++;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      const finish = () => {
        pendingLoads = Math.max(0, pendingLoads - 1);
      };
      img.onload = () => {
        if (!alive) return;
        try {
          const tex = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          rec.glTex = tex;
          rec.w = img.naturalWidth || 1;
          rec.h = img.naturalHeight || 1;
          rec.ready = true;
        } catch {
          rec.ready = false;
        }
        finish();
      };
      img.onerror = finish;
      img.src = src;
    };

    slides.forEach((s) => loadTex(s.src));

    let viewW = 1;
    let viewH = 1;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      viewW = Math.max(1, window.innerWidth);
      viewH = Math.max(1, window.innerHeight);
      const pw = Math.round(viewW * dpr);
      const ph = Math.round(viewH * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      gl.viewport(0, 0, pw, ph);
    };
    resize();

    const backdropRgb = parseRgb(backdrop);
    let clock = 0;
    let galleryStart = -1;
    let textHalfW = -1;
    let glyphs: HTMLElement[] | null = null;
    let markEl: HTMLElement | null | undefined;
    let handoffFired = false;

    const expandDur = 0.95; // `me` from Preloader Pro V2
    const dissolveDur = 0.55; // smooth reveal into live site hero
    const totalDur = Math.max(3.4, duration);

    const drawCard = (card: CardDraw) => {
      const slide = slides[card.slot];
      const texRec = slide ? textures.get(slide.src) : undefined;
      const hasTex = !card.solid && Boolean(texRec?.ready && texRec.glTex);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, hasTex && texRec?.glTex ? texRec.glTex : null);
      const tint = card.solid ?? FALLBACK_RGBS[card.slot % FALLBACK_RGBS.length];

      gl.uniform2f(loc.uView, viewW, viewH);
      gl.uniform2f(loc.uMid, card.x, card.y);
      gl.uniform2f(loc.uDim, card.w, card.h);
      gl.uniform2f(loc.uBox, card.w, card.h);
      gl.uniform1f(loc.uTurn, card.turn ?? 0);
      gl.uniform1f(loc.uArc, card.arc ?? 0);
      gl.uniform2f(loc.uDrag, card.drag ? card.drag[0] : 0, card.drag ? card.drag[1] : 0);
      gl.uniform1f(loc.uBillow, card.billow ?? 0);
      gl.uniform1f(loc.uClock, clock);
      gl.uniform2f(loc.uHand, 0.5, 0.5);
      gl.uniform2f(loc.uFlow, 0, 0);
      gl.uniform1f(loc.uCloth, 0);
      gl.uniform1f(loc.uReach, 0.2);
      gl.uniform1f(loc.uHasTex, hasTex ? 1 : 0);
      gl.uniform3f(loc.uTint, tint[0], tint[1], tint[2]);
      gl.uniform2f(
        loc.uTexDim,
        hasTex && texRec ? texRec.w : card.w,
        hasTex && texRec ? texRec.h : card.h
      );
      gl.uniform1f(loc.uRound, Math.min(card.round ?? 0, card.w / 2, card.h / 2));
      gl.uniform1f(loc.uFade, card.fade ?? 1);
      gl.uniform1f(loc.uTiles, card.tiles ?? -1);
      gl.uniform1f(loc.uTileRows, 9);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    };

    const buildCards = (t: number, expandT: number): CardDraw[] => {
      const count = slides.length;
      const galleryEnd = totalDur - expandDur - dissolveDur;
      const span = Math.max(0.4, galleryEnd - galleryStart);
      const progress = clamp01((t - galleryStart) / span);
      const cards: CardDraw[] = [];
      const cx = viewW / 2;
      const cy = viewH / 2;
      const out = easeOut3(clamp01(expandT * 1.6));

      if (activeStyle === "horizontal") {
        const sc = Math.min(
          1,
          (viewH * 0.42) / Math.max(1, rail.height),
          (viewW * 0.34) / Math.max(1, rail.width)
        );
        const w = rail.width * sc;
        const h = rail.height * sc;
        const step = w * 1.16;
        const travel = step * Math.max(3, count * 0.8);
        const offset = travel * easeOut5(progress);
        const dir = rail.direction === "right" ? -1 : 1;
        const curve = Math.max(-1, Math.min(1, rail.curve));
        const repeats = Math.ceil(viewW / step / count) + 1;

        for (let rep = -repeats; rep <= repeats; rep++) {
          for (let s = 0; s < count; s++) {
            const idx = s - heroIdx + rep * count;
            const x = cx + idx * step + dir * (travel - offset);
            if (x < -w * 1.5 || x > viewW + w * 1.5) continue;
            const nx = (x - cx) / (viewW * 0.5);
            const dropY = viewH * 0.2;
            let y = cy + curve * nx * nx * dropY;
            const slope = (curve * 2 * nx * dropY) / (viewW * 0.5);
            const stagger = clamp01((x / viewW) * 0.8);
            const rise = easeOut5(clamp01((t - galleryStart - stagger * 0.35) / 0.7));
            y += (1 - rise) * viewH * 0.7;
            const lead = idx === 0;
            const d = lead ? 0 : out;
            cards.push({
              slot: s,
              lead,
              x: x + (x - cx) * d * 0.35,
              y: y + (y - cy) * d * 0.35 + d * viewH * 0.06,
              w: w * (1 - d * 0.25),
              h: h * (1 - d * 0.25),
              turn: Math.atan(slope) * 0.6,
              arc: curve * w * 0.09,
              round: Math.max(2, w * 0.035),
              fade: rise * (1 - d),
            });
          }
        }
      } else if (activeStyle === "deck") {
        const w = Math.min(viewW, viewH) * 0.3;
        const h = w * 1.3;
        const dealSpan = span * 0.82;
        for (let i = 0; i < count; i++) {
          const slot = (heroIdx + 1 + i) % count;
          const lead = slot === heroIdx;
          const startAt = galleryStart + (count > 1 ? (i / (count - 1)) * dealSpan : 0) * 0.92;
          const k = easeOut5(clamp01((t - startAt) / 0.62));
          if (k <= 0) continue;
          const side = i % 2 ? -1 : 1;
          const sx = cx + side * viewW * 0.75;
          const sy = cy + viewH * 0.45 + (i % 3) * viewH * 0.08;
          const restRot = lead ? 0 : (((i * 7919) % 100) / 100 - 0.5) * 0.22;
          const d = lead ? 0 : out;
          cards.push({
            slot,
            lead,
            x: lerp(sx, cx, k) + side * d * viewW * 0.7,
            y: lerp(sy, cy, k) - Math.sin(k * Math.PI) * viewH * 0.06 + d * viewH * 0.15,
            w: w * (1 - d * 0.2),
            h: h * (1 - d * 0.2),
            turn: lerp(side * 0.7, restRot, k) + side * d * 0.6,
            round: Math.max(2, w * 0.025),
            fade: 1 - d,
          });
        }
      } else if (activeStyle === "columns") {
        const cols = viewW > viewH * 1.2 ? 5 : 3;
        const midCol = (cols - 1) / 2;
        const w = Math.min(viewW * 0.17, viewH * 0.26);
        const h = w * 1.3;
        const stepY = h * 1.12;
        const stepX = w * 1.22;
        const travel = viewH * 1.6;
        const moved = travel * easeOut5(progress);

        for (let c = 0; c < cols; c++) {
          const dir = c % 2 ? -1 : 1;
          const colOffset = dir * (travel - moved) * (c === midCol ? 1 : 0.85 + 0.1 * c);
          const x = cx + (c - midCol) * stepX;
          const appear = easeOut5(
            clamp01((t - galleryStart - Math.abs(c - midCol) * 0.08) / 0.6)
          );
          const minRow = Math.floor((-h - cy - colOffset) / stepY);
          const maxRow = Math.ceil((viewH + h - cy - colOffset) / stepY);
          for (let r = minRow; r <= maxRow; r++) {
            const slot = (((heroIdx + r * cols + (c - midCol)) % count) + count) % count;
            const lead = c === midCol && r === 0;
            const d = lead ? 0 : out;
            const y = cy + r * stepY + colOffset;
            cards.push({
              slot,
              lead,
              x: x + (x - cx) * d * 0.6,
              y: y + dir * d * viewH * 0.6,
              w: w * (1 - d * 0.2),
              h: h * (1 - d * 0.2),
              round: Math.max(2, w * 0.03),
              fade: appear * (1 - d),
            });
          }
        }
      } else if (activeStyle === "assemble") {
        const cols = viewW >= viewH ? 5 : 3;
        const rows = viewW >= viewH ? 3 : 5;
        const cellW = (viewW * 0.8) / cols;
        const cellH = (viewH * 0.74) / rows;
        const w = cellW * 0.86;
        const h = cellH * 0.86;
        const spread = 1 + 0.18 * easeInOut4(progress);
        let nonHero = 0;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const dx = c - (cols - 1) / 2;
            const dy = r - (rows - 1) / 2;
            const lead = dx === 0 && dy === 0;
            const slot = lead ? heroIdx : (heroIdx + 1 + nonHero++) % count;
            const seed = r * 31 + c * 17;
            const ang = (((seed * 2654435761) % 1000) / 1000) * Math.PI * 2;
            const delay = (((seed * 7919) % 100) / 100) * 0.45 + (lead ? 0.5 : 0);
            const k = easeOut5(clamp01((t - galleryStart - delay) / 0.8));
            const tx = cx + dx * cellW * spread;
            const ty = cy + dy * cellH * spread;
            const d = lead ? 0 : out;
            cards.push({
              slot,
              lead,
              x: lerp(cx + Math.cos(ang) * viewW * 0.9, tx, k) + (tx - cx) * d * 0.8,
              y: lerp(cy + Math.sin(ang) * viewH * 0.9, ty, k) + (ty - cy) * d * 0.8,
              w: w * spread * (0.5 + 0.5 * k),
              h: h * spread * (0.5 + 0.5 * k),
              turn: (1 - k) * (ang - Math.PI),
              round: Math.max(2, w * 0.03),
              fade: (k > 0 ? 1 : 0) * (1 - d),
            });
          }
        }
      } else if (activeStyle === "drop") {
        const w = Math.min(viewW, viewH) * 0.24;
        const h = w * 1.18;
        const pad = w * 0.06;
        const chin = w * 0.22;
        const paper: [number, number, number] = [0.957, 0.945, 0.918];
        const dropSpan = span * 0.82;
        let leadPhoto: CardDraw | null = null;
        let leadFrame: CardDraw | null = null;

        for (let i = 0; i < count; i++) {
          const slot = (heroIdx + 1 + i) % count;
          const lead = slot === heroIdx;
          const startAt = galleryStart + (count > 1 ? (i / (count - 1)) * dropSpan : 0);
          const k = easeOut5(clamp01((t - startAt) / 0.75));
          if (k <= 0) continue;
          const rx = ((slot * 7919 + 13) % 997) / 997;
          const ry = ((slot * 104729 + 7) % 991) / 991;
          const ang = rx * Math.PI * 2;
          const tx = lead ? cx : cx + Math.cos(ang) * viewW * (0.12 + ry * 0.2);
          const ty = lead ? cy - chin * 0.3 : cy + Math.sin(ang) * viewH * (0.08 + ry * 0.14);
          const restRot = lead ? -0.03 : (ry - 0.5) * 0.7;
          const d = lead ? 0 : out;
          const inv = 1 - k;
          const sc = (1 + inv * inv * 0.75) * (1 - d * 0.15);
          const rot = restRot + inv * (rx > 0.5 ? 0.45 : -0.45);
          const px = tx + (tx - cx) * d * 0.9;
          const py = ty - inv * viewH * 0.12 + (ty - cy) * d * 0.9;
          const alpha = clamp01(k * 4) * (1 - d);
          const chinShift = ((chin - pad) / 2) * sc;

          const frame: CardDraw = {
            slot,
            lead: false,
            solid: paper,
            x: px - Math.sin(rot) * chinShift,
            y: py + Math.cos(rot) * chinShift,
            w: (w + pad * 2) * sc,
            h: (h + pad + chin) * sc,
            turn: rot,
            round: 2,
            fade: alpha,
          };
          const photo: CardDraw = {
            slot,
            lead,
            x: px,
            y: py,
            w: w * sc,
            h: h * sc,
            turn: rot,
            round: 1,
            fade: alpha,
          };
          if (lead) {
            leadFrame = { ...frame, fade: alpha * (1 - clamp01(expandT * 3)) };
            leadPhoto = photo;
          } else {
            cards.push(frame, photo);
          }
        }
        if (leadFrame && leadPhoto) {
          cards.push(leadFrame, leadPhoto);
        }
      } else {
        // Default: "circle"
        const minSide = Math.min(viewW, viewH);
        if (textHalfW < 0) {
          const child = openingEl.firstElementChild;
          textHalfW = child ? child.getBoundingClientRect().width / 2 : 0;
        }
        const radius = Math.min(minSide * 0.46, Math.max(minSide * 0.31, textHalfW + minSide * 0.09));
        const w = minSide * 0.12;
        const h = w * 1.32;
        const spin = -2.6 * (1 - easeOut5(progress));

        for (let i = 0; i < count; i++) {
          const rel = i - heroIdx;
          const angle = -Math.PI / 2 + (rel * Math.PI * 2) / count + spin;
          const order = (((rel % count) + count) % count) / count;
          const k = easeOut5(clamp01((t - galleryStart - order * 0.4) / 0.75));
          const lead = rel === 0;
          const d = lead ? 0 : out;
          const r = radius * (0.72 + 0.28 * k) * (1 + d * 0.45);
          cards.push({
            slot: i,
            lead,
            x: cx + Math.cos(angle) * r,
            y: cy + Math.sin(angle) * r,
            w: w * (0.6 + 0.4 * k) * (1 - d * 0.3),
            h: h * (0.6 + 0.4 * k) * (1 - d * 0.3),
            turn: angle + Math.PI / 2,
            round: Math.max(2, w * 0.04),
            fade: k * (1 - d),
          });
        }
      }

      return cards;
    };

    const expandCard = (card: CardDraw, t: number): CardDraw => {
      const k = easeInOut4(t);
      return {
        ...card,
        x: lerp(card.x, viewW / 2, k),
        y: lerp(card.y, viewH / 2, k),
        w: lerp(card.w, viewW, k),
        h: lerp(card.h, viewH, k),
        turn: lerp(card.turn ?? 0, 0, k),
        round: lerp(card.round ?? 0, 0, k),
        arc: lerp(card.arc ?? 0, 0, k),
        fade: 1,
      };
    };

    const updateOpening = (t: number) => {
      const galleryEnd = totalDur - expandDur - dissolveDur;
      const exitAt = activeStyle !== "circle" && galleryStart >= 0 ? galleryStart + 0.2 : galleryEnd - 0.45;
      if (!glyphs) {
        glyphs = Array.from(openingEl.querySelectorAll<HTMLElement>("[data-glyph]"));
      }
      if (markEl === undefined) {
        markEl = openingEl.querySelector<HTMLElement>("[data-mark]");
      }
      glyphs.forEach((el, idx) => {
        const enter = easeOut5(clamp01((t - 0.08 - idx * 0.032) / 0.7));
        const exit = clamp01((t - exitAt - idx * 0.018) / 0.45);
        const yPct = (1 - enter) * 105 - exit * exit * exit * 105;
        el.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
      });
      if (markEl) {
        const enter = easeOut5(clamp01((t - 0.08) / 0.8));
        const exit = clamp01((t - exitAt) / 0.4);
        markEl.style.opacity = String(enter * (1 - exit));
        markEl.style.transform = `scale(${(0.92 + 0.08 * enter - 0.05 * exit).toFixed(4)})`;
      }
    };

    const renderFrame = () => {
      const galleryEnd = totalDur - expandDur - dissolveDur;
      const loaded = pendingLoads === 0;
      if (galleryStart < 0 && clock >= totalDur * 0.15 && (loaded || clock >= totalDur * 0.35)) {
        galleryStart = clock;
      }

      const expandT = clamp01((clock - galleryEnd) / expandDur);
      const dissolveT = clamp01((clock - galleryEnd - expandDur) / dissolveDur);
      const backdropAlpha = 1 - easeOut3(dissolveT);

      // Fire handoff right as dissolve begins so the site Hero animates in seamlessly underneath
      if (dissolveT > 0.08 && !handoffFired) {
        handoffFired = true;
        releaseScroll();
        signalPreloaderDone();
      }

      gl.clearColor(
        backdropRgb[0] * backdropAlpha,
        backdropRgb[1] * backdropAlpha,
        backdropRgb[2] * backdropAlpha,
        backdropAlpha
      );
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (overlay.style.background !== "transparent") {
        overlay.style.background = "transparent";
      }

      updateOpening(clock);
      if (galleryStart < 0) return;

      const cards = buildCards(clock, expandT);
      let lead: CardDraw | null = null;
      for (const c of cards) {
        if (c.lead) {
          lead = c;
          continue;
        }
        if ((c.fade ?? 1) > 0.002) {
          drawCard(c);
        }
      }

      if (lead) {
        if (expandT <= 0) {
          drawCard(lead);
          return;
        }
        const exitAlpha = 1 - easeOut3(dissolveT);
        const liftScale = 1 + easeOut3(dissolveT) * 0.04;

        if (activeReveal === "mosaic") {
          const k = easeOut3(clamp01(expandT / 0.55));
          drawCard({
            ...lead,
            x: lerp(lead.x, viewW / 2, k * 0.35),
            y: lerp(lead.y, viewH / 2, k * 0.35),
            w: lead.w * (1 - k * 0.25),
            h: lead.h * (1 - k * 0.25),
            fade: (1 - k) * exitAlpha,
          });
          drawCard({
            ...lead,
            x: viewW / 2,
            y: viewH / 2,
            w: viewW * liftScale,
            h: viewH * liftScale,
            turn: 0,
            round: 0,
            arc: 0,
            fade: exitAlpha,
            tiles: clamp01(expandT * 1.08),
          });
        } else {
          const cur = expandCard(lead, expandT);
          const prev = expandCard(lead, Math.max(0, expandT - 0.07));
          const wave = Math.sin(Math.PI * expandT);
          drawCard({
            ...cur,
            w: cur.w * liftScale,
            h: cur.h * liftScale,
            drag: [(cur.x - prev.x) * 1.1, (cur.y - prev.y) * 1.1],
            billow: wave * Math.min(viewW, viewH) * 0.035,
            fade: exitAlpha,
          });
        }
      }
    };

    let rafId = 0;
    let lastTs = 0;

    const tick = (ts: number) => {
      rafId = 0;
      if (!alive) return;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
      lastTs = ts;
      clock += dt;
      renderFrame();
      if (clock >= totalDur) {
        releaseScroll();
        signalPreloaderDone();
        setDone(true);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    const onResize = () => resize();
    window.addEventListener("resize", onResize);
    rafId = requestAnimationFrame(tick);

    return () => {
      alive = false;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      releaseScroll();
      textures.forEach((t) => t.glTex && gl.deleteTexture(t.glTex));
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
      gl.deleteProgram(program);
      try {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {}
    };
  }, [done, isHome, runId, activeStyle, activeReveal, slides, heroSlot, duration, backdrop, rail]);

  const words = (openingText || "").split(" ");
  const logoSrc = openingLogoUrl.trim();

  const overlayStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    width: "100vw",
    height: "100vh",
    zIndex: layer,
    background: backdrop,
    overflow: "hidden",
  };

  return (
    <>
      {isHome && !done && (
        <div
          ref={overlayRef}
          key={`${runId}-${activeStyle}-${activeReveal}`}
          role="presentation"
          aria-hidden={true}
          data-preloader-pro-v2="active"
          style={overlayStyle}
        >
          <canvas
            ref={canvasRef}
            aria-hidden={true}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              display: "block",
            }}
          />
          <div
            ref={openingRef}
            aria-hidden={true}
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
              padding: 24,
              color,
            }}
          >
            {openingKind === "logo" ? (
              logoSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  data-mark={true}
                  src={logoSrc}
                  alt=""
                  style={{
                    width: openingLogoWidth,
                    height: "auto",
                    display: "block",
                    opacity: 0,
                  }}
                />
              ) : null
            ) : (
              <div
                className="font-display"
                style={{
                  fontSize: "clamp(26px, 4.4vw, 56px)",
                  fontWeight: 500,
                  letterSpacing: "-0.03em",
                  lineHeight: 1.05,
                  textAlign: "center",
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  columnGap: "0.28em",
                  maxWidth: "min(90vw, 560px)",
                }}
              >
                {words.map((word, wi) => (
                  <span
                    key={wi}
                    style={{
                      display: "inline-flex",
                      overflow: "hidden",
                      paddingBottom: "0.08em",
                    }}
                  >
                    {word.split("").map((ch, ci) => (
                      <span
                        key={ci}
                        data-glyph={true}
                        style={{
                          display: "inline-block",
                          transform: "translate3d(0, 105%, 0)",
                        }}
                      >
                        {ch}
                      </span>
                    ))}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {isHome && menuVisible && (
        <IntroStyleMenu
          value={activeStyle}
          ready={done}
          onPick={(next) => {
            setActiveStyle(next);
            setDone(false);
            setRunId((n) => n + 1);
          }}
        />
      )}
    </>
  );
}
