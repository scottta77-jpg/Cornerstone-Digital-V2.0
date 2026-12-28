"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { VisuvateMark } from "@/components/BrandMarks";
import BorderShine from "@/components/BorderShine";
import RollText from "@/components/RollText";
import { lockScroll, unlockScroll } from "@/lib/lenis";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export interface HeroProject {
  title: string;
  slug: string;
  desktop: string;
  mobile?: string | null;
  themes: string[];
}

const CHEVRON_DOWN = (
  <svg
    viewBox="0 0 24 24"
    className="size-2.5 shrink-0"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);

const ALIGN_ICONS = [
  <>
    <rect x="1" y="2" width="1.5" height="12" rx={0.75} />
    <rect x="4.5" y="5.75" width="9.5" height="4.5" rx="1.6" />
  </>,
  <>
    <rect x="7.25" y="2" width="1.5" height="12" rx={0.75} />
    <rect x="3.25" y="5.75" width="9.5" height="4.5" rx="1.6" />
  </>,
  <>
    <rect x="2" y="5.75" width="9.5" height="4.5" rx="1.6" />
    <rect x="13.5" y="2" width="1.5" height="12" rx={0.75} />
  </>,
  <>
    <rect x="2" y="1" width="12" height="1.5" rx={0.75} />
    <rect x="5.75" y="4.5" width="4.5" height="9.5" rx="1.6" />
  </>,
  <>
    <rect x="2" y="7.25" width="12" height="1.5" rx={0.75} />
    <rect x="5.75" y="3.25" width="4.5" height="9.5" rx="1.6" />
  </>,
  <>
    <rect x="5.75" y="2" width="4.5" height="9.5" rx="1.6" />
    <rect x="2" y="13.5" width="12" height="1.5" rx={0.75} />
  </>,
  <>
    <rect x="1" y="2" width="1.5" height="12" rx={0.75} />
    <rect x="5.75" y="4" width="4.5" height="8" rx="1.6" />
    <rect x="13.5" y="2" width="1.5" height="12" rx={0.75} />
  </>,
  <>
    <rect x="2" y="1" width="12" height="1.5" rx={0.75} />
    <rect x="4" y="5.75" width="8" height="4.5" rx="1.6" />
    <rect x="2" y="13.5" width="12" height="1.5" rx={0.75} />
  </>,
];

function PropGroup({
  title,
  plus,
  children,
}: {
  title: string;
  plus?: boolean;
  children?: ReactNode;
}) {
  return (
    <section
      className={`border-b border-hairline px-[15px] pt-[17px] ${
        children ? "pb-4" : "pb-[17px]"
      }`}
    >
      <header className="flex items-center justify-between">
        <p className="font-text text-[13px] leading-[1.2] font-semibold tracking-normal text-fg">
          {title}
        </p>
        {plus && (
          <svg
            viewBox="0 0 24 24"
            className="size-3 text-fg-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        )}
      </header>
      {children && (
        <div className="mt-[17px] flex flex-col gap-2.5">{children}</div>
      )}
    </section>
  );
}

function PropRow({
  label,
  dim,
  children,
}: {
  label: string;
  dim?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_134px] items-center">
      <span
        className={`pl-[15px] text-[12px] ${
          dim ? "text-fg-subtle" : "text-fg-muted"
        }`}
      >
        {label}
      </span>
      {children}
    </div>
  );
}

const FIELD_CLS =
  "flex h-[30px] items-center rounded-[6px] bg-field px-2.5 text-[12px] text-fg";

function PropValue({ children }: { children: ReactNode }) {
  return <span className={FIELD_CLS}>{children}</span>;
}

function PropSelect({ children }: { children: ReactNode }) {
  return (
    <span className={`${FIELD_CLS} justify-between gap-0.5 !px-2`}>
      <span className="whitespace-nowrap">{children}</span>
      <span className="text-fg-muted">{CHEVRON_DOWN}</span>
    </span>
  );
}

function PropSplit({ children }: { children: ReactNode }) {
  return <span className="grid grid-cols-2 gap-2.5">{children}</span>;
}

function PropSegment({
  items,
  active,
}: {
  items: ReactNode[];
  active: number;
}) {
  return (
    <span className="flex h-[30px] gap-0 rounded-[6px] bg-field p-0.5">
      {items.map((item, idx) => (
        <span
          key={idx}
          className={`flex flex-1 items-center justify-center rounded-[4px] text-[12px] ${
            idx === active
              ? "bg-tint-strong shadow-[0_1px_2px_var(--vv-raise-shadow)] text-fg"
              : "text-fg-subtle"
          }`}
        >
          {item}
        </span>
      ))}
    </span>
  );
}

function PropSlider({ pct }: { pct: number }) {
  return (
    <span className="relative flex h-[30px] items-center">
      <span className="h-[2px] w-full rounded-full bg-field" />
      <span
        className="absolute left-0 h-[2px] rounded-full bg-blue-500"
        style={{ width: `${pct}%` }}
      />
      <span
        className="absolute size-[11px] -translate-x-1/2 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.5)]"
        style={{ left: `${pct}%` }}
      />
    </span>
  );
}

function RightInspector({ t = (s: string) => s }: { t?: (s: string) => string }) {
  return (
    <div aria-hidden={true} className="w-full select-none">
      <div className="flex items-center justify-between border-b border-hairline px-[15px] py-[22px]">
        {ALIGN_ICONS.map((icon, idx) => (
          <svg key={idx} viewBox="0 0 16 16" className="size-4 fill-icon">
            {icon}
          </svg>
        ))}
      </div>
      <PropGroup title={t("Position")}>
        <PropRow label={t("Type")}>
          <PropValue>{t("Relative")}</PropValue>
        </PropRow>
      </PropGroup>
      <PropGroup title={t("Size")} plus>
        <PropRow label={t("Width")}>
          <PropSplit>
            <PropValue>1fr</PropValue>
            <PropSelect>{t("Fill")}</PropSelect>
          </PropSplit>
        </PropRow>
        <PropRow label={t("Height")}>
          <PropSplit>
            <PropValue>{t("Auto")}</PropValue>
            <PropSelect>{t("Fit")}</PropSelect>
          </PropSplit>
        </PropRow>
        <PropRow label={t("Max Width")}>
          <PropSplit>
            <PropValue>1200</PropValue>
            <PropSelect>{t("Fixed")}</PropSelect>
          </PropSplit>
        </PropRow>
      </PropGroup>
      <PropGroup title={t("Layout")}>
        <PropRow label={t("Direction")}>
          <PropSegment
            active={1}
            items={[
              <svg
                key="h"
                viewBox="0 0 24 24"
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" />
              </svg>,
              <svg
                key="v"
                viewBox="0 0 24 24"
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4" />
              </svg>,
            ]}
          />
        </PropRow>
        <PropRow label={t("Distribute")}>
          <PropSelect>{t("End")}</PropSelect>
        </PropRow>
        <PropRow label={t("Align")}>
          <PropSegment
            active={0}
            items={[0, 1, 2].map((i) => (
              <svg key={i} viewBox="0 0 16 16" className="size-4 fill-current">
                {ALIGN_ICONS[i]}
              </svg>
            ))}
          />
        </PropRow>
        <PropRow label={t("Wrap")}>
          <PropSegment active={1} items={["Yes", "No"]} />
        </PropRow>
        <PropRow label={t("Gap")}>
          <PropSplit>
            <PropValue>15</PropValue>
            <PropSlider pct={25} />
          </PropSplit>
        </PropRow>
        <PropRow label={t("Padding")}>
          <PropSplit>
            <PropValue>10</PropValue>
            <PropSegment
              active={0}
              items={[
                <svg
                  key="all"
                  viewBox="0 0 24 24"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="5" y="5" width="14" height="14" rx="3" />
                </svg>,
                <svg
                  key="side"
                  viewBox="0 0 24 24"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="4 4"
                >
                  <rect x="5" y="5" width="14" height="14" rx="3" />
                </svg>,
              ]}
            />
          </PropSplit>
        </PropRow>
      </PropGroup>
      <PropGroup title={t("Effects")} plus>
        <PropRow label={t("Appear")}>
          <span className={`${FIELD_CLS} gap-2 px-1`}>
            <span className="grid size-[22px] shrink-0 place-items-center rounded-[5px] bg-blue-500">
              <svg viewBox="0 0 24 24" className="size-3.5 fill-white">
                <path d="M12 2.5l1.9 5.35a3 3 0 0 0 1.8 1.8L21 11.5l-5.3 1.85a3 3 0 0 0-1.8 1.8L12 20.5l-1.9-5.35a3 3 0 0 0-1.8-1.8L3 11.5l5.3-1.85a3 3 0 0 0 1.8-1.8L12 2.5Z" />
              </svg>
            </span>
            Effect
          </span>
        </PropRow>
      </PropGroup>
      <PropGroup title={t("Overlays")} plus />
      <PropGroup title={t("Cursor")} plus />
      <PropGroup title={t("Styles")} plus>
        <PropRow label={t("Opacity")}>
          <PropSplit>
            <PropValue>1</PropValue>
            <PropSlider pct={100} />
          </PropSplit>
        </PropRow>
        <PropRow label={t("Visible")} dim>
          <PropSegment active={0} items={["True", "No"]} />
        </PropRow>
      </PropGroup>
    </div>
  );
}

const EDGE_GLOW_FRAG = `
precision highp float;
uniform vec2  u_res;
uniform float u_time;
uniform float u_hover;
uniform float u_fire;

void main(){
  float asp = u_res.x / u_res.y;
  vec2  p   = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  vec2  ext = vec2(0.5 * asp, 0.5);

  float r  = 0.035;
  vec2  q  = abs(p) - (ext - vec2(r));
  float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  float depth = max(-sd, 0.0);

  float ang  = atan(p.y, p.x);
  float shim = 0.80 + 0.20 * sin(ang * 3.0 + u_time * 1.10)
                    + 0.12 * sin(ang * 5.0 - u_time * 0.80);

  vec3 BLUE = vec3(0.0, 0.600, 1.0);
  vec3 CYAN = vec3(0.72, 0.90, 1.0);

  float band = exp(-depth / 0.085);
  float hot  = exp(-depth / 0.020);
  float edge = (band * 0.70 + hot * 0.90) * u_hover * shim;

  float fireOn = step(0.0001, u_fire);
  float aa = 1.5 / u_res.y;

  float t   = u_fire;
  float s   = 1.0 - t;
  float rd  = smoothstep(0.30, 0.92, t);
  float R   = 0.45 * s;
  vec2  ap  = mix(ext * s, vec2(R), rd);
  float apr = min(mix(0.035, R, rd), min(ap.x, ap.y));

  vec2  aq   = abs(p) - ap + apr;
  float apSD = min(max(aq.x, aq.y), 0.0) + length(max(aq, 0.0)) - apr;

  float cover = smoothstep(-aa, aa, apSD) * fireOn;
  float wall  = exp(-abs(apSD) / 0.030) * fireOn;

  vec3 gcol = mix(BLUE, CYAN, hot);
  vec3 col = gcol * edge * (1.0 - cover);
  col += gcol * wall * (1.15 + u_fire * 1.5);

  float a = clamp(cover + edge * 0.90 + wall * 0.95, 0.0, 1.0);
  float done = smoothstep(0.93, 1.0, u_fire);
  col = mix(col, vec3(0.0), done);
  a   = mix(a, 1.0, done);

  gl_FragColor = vec4(col, a);
}`;

function EdgeGlowCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl", {
        alpha: true,
        premultipliedAlpha: false,
        antialias: false,
      });
    } catch {
      gl = null;
    }
    if (!gl) return;
    if (gl.isContextLost()) {
      if (attempt < 3) queueMicrotask(() => setAttempt((a) => a + 1));
      return;
    }
    const ctx = gl;
    const onLost = (e: Event) => {
      e.preventDefault();
      canvas.style.display = "none";
      if (attempt < 3) queueMicrotask(() => setAttempt((a) => a + 1));
    };
    canvas.addEventListener("webglcontextlost", onLost);

    const compile = (type: number, src: string) => {
      const sh = ctx.createShader(type);
      if (!sh) return null;
      ctx.shaderSource(sh, src);
      ctx.compileShader(sh);
      return ctx.getShaderParameter(sh, ctx.COMPILE_STATUS) ? sh : null;
    };
    const vs = compile(
      ctx.VERTEX_SHADER,
      "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }"
    );
    const fs = compile(ctx.FRAGMENT_SHADER, EDGE_GLOW_FRAG);
    if (!vs || !fs) return;
    const prog = ctx.createProgram();
    if (!prog) return;
    ctx.attachShader(prog, vs);
    ctx.attachShader(prog, fs);
    ctx.linkProgram(prog);
    if (!ctx.getProgramParameter(prog, ctx.LINK_STATUS)) return;
    ctx.useProgram(prog);

    const buf = ctx.createBuffer();
    ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
    ctx.bufferData(
      ctx.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      ctx.STATIC_DRAW
    );
    const pos = ctx.getAttribLocation(prog, "a");
    ctx.enableVertexAttribArray(pos);
    ctx.vertexAttribPointer(pos, 2, ctx.FLOAT, false, 0, 0);

    const uRes = ctx.getUniformLocation(prog, "u_res");
    const uTime = ctx.getUniformLocation(prog, "u_time");
    const uHover = ctx.getUniformLocation(prog, "u_hover");
    const uFire = ctx.getUniformLocation(prog, "u_fire");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const start = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      resize();
      const hover = Math.min((now - start) / 620, 1);
      ctx.clearColor(0, 0, 0, 0);
      ctx.clear(ctx.COLOR_BUFFER_BIT);
      ctx.uniform2f(uRes, canvas.width, canvas.height);
      ctx.uniform1f(uTime, now / 1000);
      ctx.uniform1f(uHover, hover);
      ctx.uniform1f(uFire, 0);
      ctx.drawArrays(ctx.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", onLost);
      ctx.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [attempt]);

  return (
    <canvas
      key={attempt}
      ref={ref}
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden={true}
    />
  );
}

const subscribePortrait = (cb: () => void) => {
  const m = window.matchMedia("(orientation: portrait)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const getPortrait = () => window.matchMedia("(orientation: portrait)").matches;

function PreviewOverlay({
  target,
}: {
  target: { title: string; desktop: string; mobile?: string | null } | null;
}) {
  const portrait = useSyncExternalStore(
    subscribePortrait,
    getPortrait,
    () => false
  );

  useEffect(() => {
    if (!target) return;
    lockScroll();
    return unlockScroll;
  }, [target]);

  if (typeof document === "undefined" || !target) return null;

  return createPortal(
    <div
      className="pointer-events-none fixed inset-0 z-[200] overflow-hidden"
      role="dialog"
      aria-label={`Preview of ${target.title}`}
    >
      <div className="absolute inset-0 bg-black/78 backdrop-blur-[7px]" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={portrait ? target.mobile ?? target.desktop : target.desktop}
        alt={target.title}
        className="absolute inset-x-0 top-0 w-full select-none"
        draggable={false}
        style={{ WebkitTouchCallout: "none" } as CSSProperties}
        onContextMenu={(e) => e.preventDefault()}
      />
      <div
        aria-hidden={true}
        className="absolute inset-0"
        style={{ boxShadow: "inset 0 0 200px 40px rgba(0, 0, 0, 0.55)" }}
      />
      <EdgeGlowCanvas />
    </div>,
    document.body
  );
}

const EDITOR_PAGES = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Works", href: "/works" },
  { label: "Services", href: "/#services" },
  { label: "Blogs", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

const LANG_NAMES: Record<string, string> = {
  EN: "English",
  ES: "Espanol",
  FR: "Francais",
  DE: "Deutsch",
  HI: "हिन्दी",
};

const LANGS: { code: string; tabs: [string, string, string]; words: Record<string, string> }[] = [
  { code: "EN", tabs: ["Pages", "Layers", "Assets"], words: {} },
  {
    code: "ES",
    tabs: ["Páginas", "Capas", "Recursos"],
    words: {
      Home: "Inicio",
      "About Us": "Nosotros",
      Works: "Proyectos",
      Services: "Servicios",
      Blogs: "Blog",
      Contact: "Contacto",
      Hero: "Portada",
      "Tech Stack": "Tecnologías",
      Introduction: "Introducción",
      "Featured Works": "Destacados",
      Approach: "Enfoque",
      FAQs: "Preguntas",
      CTA: "Llamada",
      Footer: "Pie de página",
      Studio: "Estudio",
      Values: "Valores",
      Team: "Equipo",
      Filters: "Filtros",
      "Project Grid": "Cuadrícula",
      "Service List": "Lista de servicios",
      Process: "Proceso",
      "Featured Post": "Entrada destacada",
      "Post Grid": "Entradas",
      "Enquiry Form": "Formulario",
      Details: "Detalles",
      Position: "Posición",
      Size: "Tamaño",
      Layout: "Diseño",
      Align: "Alinear",
      Width: "Ancho",
      Height: "Alto",
      Gap: "Espacio",
      Padding: "Relleno",
      Opacity: "Opacidad",
      Fill: "Rellenar",
      Relative: "Relativo",
      Fixed: "Fijo",
      Auto: "Auto",
      Fit: "Ajustar",
      End: "Fin",
      Type: "Tipo",
      "Max Width": "Ancho máx.",
      Appear: "Aparecer",
      Direction: "Dirección",
      Distribute: "Distribuir",
      Visible: "Visible",
      Wrap: "Ajuste",
      Cursor: "Cursor",
      Effects: "Efectos",
      Overlays: "Superposiciones",
      Styles: "Estilos",
    },
  },
  {
    code: "FR",
    tabs: ["Pages", "Calques", "Ressources"],
    words: {
      Home: "Accueil",
      "About Us": "À propos",
      Works: "Projets",
      Services: "Services",
      Blogs: "Blog",
      Contact: "Contact",
      Hero: "Bannière",
      "Tech Stack": "Technologies",
      Introduction: "Introduction",
      "Featured Works": "Sélection",
      Approach: "Approche",
      FAQs: "Questions",
      CTA: "Appel à action",
      Footer: "Pied de page",
      Studio: "Studio",
      Values: "Valeurs",
      Team: "Équipe",
      Filters: "Filtres",
      "Project Grid": "Grille",
      "Service List": "Liste des services",
      Process: "Processus",
      "Featured Post": "À la une",
      "Post Grid": "Articles",
      "Enquiry Form": "Formulaire",
      Details: "Détails",
      Position: "Position",
      Size: "Taille",
      Layout: "Disposition",
      Align: "Aligner",
      Width: "Largeur",
      Height: "Hauteur",
      Gap: "Écart",
      Padding: "Marge",
      Opacity: "Opacité",
      Fill: "Remplir",
      Relative: "Relatif",
      Fixed: "Fixe",
      Auto: "Auto",
      Fit: "Ajuster",
      End: "Fin",
      Type: "Type",
      "Max Width": "Largeur max.",
      Appear: "Apparition",
      Direction: "Direction",
      Distribute: "Répartir",
      Visible: "Visible",
      Wrap: "Retour",
      Cursor: "Curseur",
      Effects: "Effets",
      Overlays: "Calques",
      Styles: "Styles",
    },
  },
  {
    code: "DE",
    tabs: ["Seiten", "Ebenen", "Medien"],
    words: {
      Home: "Startseite",
      "About Us": "Über uns",
      Works: "Projekte",
      Services: "Leistungen",
      Blogs: "Blog",
      Contact: "Kontakt",
      Hero: "Titelbereich",
      "Tech Stack": "Technologien",
      Introduction: "Einführung",
      "Featured Works": "Ausgewählt",
      Approach: "Vorgehen",
      FAQs: "Fragen",
      CTA: "Handlungsaufruf",
      Footer: "Fußzeile",
      Studio: "Studio",
      Values: "Werte",
      Team: "Team",
      Filters: "Filter",
      "Project Grid": "Raster",
      "Service List": "Leistungsliste",
      Process: "Ablauf",
      "Featured Post": "Hauptbeitrag",
      "Post Grid": "Beiträge",
      "Enquiry Form": "Formular",
      Details: "Details",
      Position: "Position",
      Size: "Größe",
      Layout: "Layout",
      Align: "Ausrichten",
      Width: "Breite",
      Height: "Höhe",
      Gap: "Abstand",
      Padding: "Innenabstand",
      Opacity: "Deckkraft",
      Fill: "Füllen",
      Relative: "Relativ",
      Fixed: "Fest",
      Auto: "Auto",
      Fit: "Anpassen",
      End: "Ende",
      Type: "Typ",
      "Max Width": "Max. Breite",
      Appear: "Erscheinen",
      Direction: "Richtung",
      Distribute: "Verteilen",
      Visible: "Sichtbar",
      Wrap: "Umbruch",
      Cursor: "Cursor",
      Effects: "Effekte",
      Overlays: "Overlays",
      Styles: "Stile",
    },
  },
  {
    code: "HI",
    tabs: ["पेज", "लेयर", "सामग्री"],
    words: {
      Home: "मुख्य पेज",
      "About Us": "हमारे बारे में",
      Works: "कार्य",
      Services: "सेवाएँ",
      Blogs: "ब्लॉग",
      Contact: "संपर्क",
      Hero: "शीर्ष भाग",
      "Tech Stack": "तकनीक",
      Introduction: "परिचय",
      "Featured Works": "चुनिंदा कार्य",
      Approach: "दृष्टिकोण",
      FAQs: "प्रश्न",
      CTA: "आह्वान",
      Footer: "फुटर",
      Studio: "स्टूडियो",
      Values: "मूल्य",
      Team: "टीम",
      Filters: "फ़िल्टर",
      "Project Grid": "प्रोजेक्ट ग्रिड",
      "Service List": "सेवा सूची",
      Process: "प्रक्रिया",
      "Featured Post": "मुख्य पोस्ट",
      "Post Grid": "पोस्ट ग्रिड",
      "Enquiry Form": "पूछताछ फ़ॉर्म",
      Details: "विवरण",
      Position: "स्थिति",
      Size: "आकार",
      Layout: "लेआउट",
      Align: "संरेखण",
      Width: "चौड़ाई",
      Height: "ऊंचाई",
      Gap: "अंतर",
      Padding: "पैडिंग",
      Opacity: "पारदर्शिता",
      Fill: "भरें",
      Relative: "सापेक्ष",
      Fixed: "निश्चित",
      Auto: "स्वतः",
      Fit: "फिट",
      End: "अंत",
      Type: "प्रकार",
      "Max Width": "अधिकतम चौड़ाई",
      Appear: "दिखाई दें",
      Direction: "दिशा",
      Distribute: "वितरित करें",
      Visible: "दृश्य",
      Wrap: "रैप",
      Cursor: "कर्सर",
      Effects: "प्रभाव",
      Overlays: "ओवरले",
      Styles: "शैलियाँ",
    },
  },
];

const PAGE_LAYERS: Record<string, string[]> = {
  Home: [
    "Hero",
    "Tech Stack",
    "Introduction",
    "Featured Works",
    "Services",
    "Approach",
    "FAQs",
    "CTA",
    "Footer",
  ],
  "About Us": ["Hero", "Studio", "Values", "Team", "CTA", "Footer"],
  Works: ["Hero", "Filters", "Project Grid", "CTA", "Footer"],
  Services: ["Hero", "Service List", "Process", "FAQs", "CTA", "Footer"],
  Blogs: ["Hero", "Featured Post", "Post Grid", "CTA", "Footer"],
  Contact: ["Hero", "Enquiry Form", "Details", "Footer"],
};

const DESKTOP_SIZES = {
  desktop: { w: 700, h: 700 },
  mobile: { w: 400, h: Math.round(6400 / 9) },
};
const MOBILE_SIZES = {
  desktop: { w: 430, h: 430 },
  mobile: { w: 232, h: Math.round(3712 / 9) },
};

const DESKTOP_WIDTHS = [448, 828, 1440];
const MOBILE_WIDTHS = [448];

function makeSrcSet(src: string, widths: number[] = DESKTOP_WIDTHS) {
  if (src.startsWith("/_next/image?")) {
    return widths
      .map((w) => `${src.replace(/([?&])w=\d+/, `$1w=${w}`)} ${w}w`)
      .join(", ");
  }
  return undefined;
}

function preloadFirstShots(projects: HeroProject[], device: "desktop" | "mobile") {
  return Promise.all(
    projects
      .slice(0, 4)
      .map((p) => (device === "desktop" ? p.desktop : p.mobile))
      .filter((u): u is string => Boolean(u))
      .map(
        (u) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.src = u;
            if (img.decode) {
              img.decode().then(() => resolve(), () => resolve());
            } else {
              resolve();
            }
          })
      )
  );
}

const waitMs = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const PANEL_TRANSITION =
  "transition-all duration-[520ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] motion-reduce:transition-none";

const ChevronRight = (cls = "w-3") => (
  <svg
    viewBox="0 0 24 24"
    className={cls}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M9 6l6 6-6 6" />
  </svg>
);

const HomeIcon = (cls = "w-4") => (
  <svg viewBox="0 0 24 24" className={cls} fill="currentColor">
    <path d="M11.34 2.28a1 1 0 0 1 1.32 0l8.5 7.42a1 1 0 0 1 .34.75V20a2 2 0 0 1-2 2h-4.25v-5.5a1 1 0 0 0-1-1h-2.4a1 1 0 0 0-1 1V22H4.5a2 2 0 0 1-2-2v-9.55a1 1 0 0 1 .34-.75l8.5-7.42Z" />
  </svg>
);

const FileIcon = (cls = "w-4") => (
  <svg
    viewBox="0 0 24 24"
    className={cls}
    fill="currentColor"
    fillRule="evenodd"
    clipRule="evenodd"
  >
    <path d="M6.5 2h6.67a1 1 0 0 1 .7.29l5.34 5.32a1 1 0 0 1 .29.71V20a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm7.25 2.42v2.9a.6.6 0 0 0 .6.6h2.9l-3.5-3.5Z" />
  </svg>
);

function ToolTip({
  text,
  children,
  open = false,
}: {
  text: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <span className="vv-tip-host relative grid">
      {children}
      <span
        aria-hidden={true}
        className={`vv-tip${
          open ? " vv-tip-open" : ""
        } pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-[6px] border border-hairline bg-bg px-2 py-[5px] text-[11px] leading-none whitespace-nowrap text-fg`}
      >
        {text}
      </span>
    </span>
  );
}

const TOOLS: {
  id: "cursor" | "zoom" | "hand";
  label: string;
  tip: string;
  icon: (cls?: string) => ReactNode;
}[] = [
  {
    id: "cursor",
    label: "Select",
    tip: "Hold a shot to preview",
    icon: (cls = "size-6") => (
      <svg
        viewBox="0 0 24 24"
        className={cls}
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.5"
      >
        <path d="M8.084 20.276c-1.06 1.38-3.264.66-3.306-1.079L4.443 5.392C4.407 3.932 6 3.012 7.247 3.773l11.788 7.192c1.485.906 1.006 3.176-.719 3.403l-5.581.738a1.84 1.84 0 0 0-1.221.705z" />
      </svg>
    ),
  },
  {
    id: "zoom",
    label: "Zoom",
    tip: "Click a shot to open its project",
    icon: (cls = "size-6") => (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor">
        <path d="M9.5 3A6.5 6.5 0 0 1 16 9.5c0 1.61-.59 3.09-1.56 4.23l.27.27h.79l5 5l-1.5 1.5l-5-5v-.79l-.27-.27A6.52 6.52 0 0 1 9.5 16A6.5 6.5 0 0 1 3 9.5A6.5 6.5 0 0 1 9.5 3m0 2C7 5 5 7 5 9.5S7 14 9.5 14S14 12 14 9.5S12 5 9.5 5" />
      </svg>
    ),
  },
  {
    id: "hand",
    label: "Pan",
    tip: "Drag the strip",
    icon: (cls = "size-6") => (
      <svg
        viewBox="0 0 24 24"
        className={cls}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      >
        <path d="M7.315 11.055v4.176m3.246-6.593V6.555c0-.892-.727-1.615-1.623-1.615s-1.623.723-1.623 1.615v3.747m3.246-.566V4.365a1.62 1.62 0 0 1 1.623-1.615c.897 0 1.623.723 1.623 1.615V9.73m0 .005v-3.18a1.624 1.624 0 0 1 3.246 0v2.19m0 0v.99m0-.99a1.62 1.62 0 0 1 1.624-1.615A1.62 1.62 0 0 1 20.3 8.745v5.935a6.57 6.57 0 0 1-6.57 6.57h-2.95a7.08 7.08 0 0 1-7.069-7.492l.015-.256a3.06 3.06 0 0 1 2.13-2.738l1.458-.462m0 0V11.4" />
      </svg>
    ),
  },
];

const SPEEDS = [0.5, 1, 1.5, 2, 4];

const subscribeSmall = (cb: () => void) => {
  const m = window.matchMedia("(max-width: 639px)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const getSmall = () => window.matchMedia("(max-width: 639px)").matches;

function HeroEditor({ projects }: { projects: HeroProject[] }) {
  const [activeTab, setActiveTab] = useState<"Pages" | "Layers" | "Assets">("Layers");
  const [langIdx, setLangIdx] = useState(0);
  const [langTipOpen, setLangTipOpen] = useState(false);
  const langTimerRef = useRef<number | undefined>(undefined);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [previewTarget, setPreviewTarget] = useState<{
    title: string;
    desktop: string;
    mobile?: string | null;
  } | null>(null);

  const lang = LANGS[langIdx];
  const t = (word: string) => lang.words[word] ?? word;

  const [selectedPage, setSelectedPage] = useState("Home");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedLayer, setSelectedLayer] = useState(0);
  const layers = PAGE_LAYERS[selectedPage] ?? PAGE_LAYERS.Home;

  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [deviceBtn, setDeviceBtn] = useState<"desktop" | "mobile">("desktop");
  const [userSwitchedDevice, setUserSwitchedDevice] = useState(false);
  const [swapping, setSwapping] = useState(false);
  const swapTokenRef = useRef(0);

  const [pageTheme, setPageTheme] = useState<"dark" | "light">("dark");
  const [canvasTheme, setCanvasTheme] = useState<"dark" | "light">("dark");
  const lastPageThemeRef = useRef<"dark" | "light" | null>(null);
  const [panelsOpen, setPanelsOpen] = useState<boolean | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() =>
      setPanelsOpen(window.matchMedia("(min-width: 640px)").matches)
    );
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!window.matchMedia("(max-width: 639px)").matches) return;
    const raf = requestAnimationFrame(() => {
      setDevice("mobile");
      setDeviceBtn("mobile");
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  const [tool, setTool] = useState<"cursor" | "zoom" | "hand">("cursor");
  const router = useRouter();
  const isSmall = useSyncExternalStore(subscribeSmall, getSmall, () => false);
  const cardSize = (isSmall ? MOBILE_SIZES : DESKTOP_SIZES)[device];
  const holdTimerRef = useRef(0);
  const holdOriginRef = useRef({ x: 0, y: 0 });
  const [speedIdx, setSpeedIdx] = useState(SPEEDS.indexOf(1));
  const dragRef = useRef<{ pointer: number; offset: number } | null>(null);
  const [grabbing, setGrabbing] = useState(false);
  const speed = SPEEDS[speedIdx];
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const speedRef = useRef(1);
  const [viewportW, setViewportW] = useState(0);
  const editorRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      setViewportW(window.innerWidth);
    };
    const onResize = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const filteredProjects = useMemo(() => {
    const matching = projects.filter((p) => p.themes.includes(canvasTheme));
    return matching.length ? matching : projects;
  }, [projects, canvasTheme]);

  useEffect(() => () => {
    swapTokenRef.current++;
  }, []);

  useEffect(() => {
    const readTheme = (): "dark" | "light" =>
      document.documentElement.getAttribute("data-theme") === "light"
        ? "light"
        : "dark";
    const initial = readTheme();
    setPageTheme(initial);
    setCanvasTheme(initial);
    lastPageThemeRef.current = initial;
    const mo = new MutationObserver(() => setPageTheme(readTheme()));
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => mo.disconnect();
  }, []);

  const canvasThemeRef = useRef<"dark" | "light">("dark");
  useEffect(() => {
    canvasThemeRef.current = canvasTheme;
  }, [canvasTheme]);

  const switchCanvasTheme = useCallback(
    (next: "dark" | "light") => {
      if (canvasThemeRef.current === next) return;
      canvasThemeRef.current = next;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setCanvasTheme(next);
        return;
      }
      const token = ++swapTokenRef.current;
      setSwapping(true);
      const matching = projects.filter((p) => p.themes.includes(next));
      const preload = preloadFirstShots(
        matching.length ? matching : projects,
        device
      );
      Promise.all([waitMs(260), Promise.race([preload, waitMs(1200)])]).then(
        () => {
          if (swapTokenRef.current === token) {
            setCanvasTheme(next);
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                if (swapTokenRef.current === token) setSwapping(false);
              })
            );
          }
        }
      );
    },
    [projects, device]
  );

  useEffect(() => {
    if (lastPageThemeRef.current !== pageTheme) {
      lastPageThemeRef.current = pageTheme;
      switchCanvasTheme(pageTheme);
    }
  }, [pageTheme, switchCanvasTheme]);

  const totalDistance = useMemo(
    () => filteredProjects.length * (cardSize.w + 20),
    [filteredProjects.length, cardSize.w]
  );

  useGSAP(
    () => {
      const el = stripRef.current;
      if (
        !el ||
        !filteredProjects.length ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }
      const tween = gsap.fromTo(
        el,
        { x: 0 },
        {
          x: -totalDistance,
          duration: totalDistance / 60,
          ease: "none",
          repeat: -1,
        }
      );
      tween.timeScale(speedRef.current);
      tweenRef.current = tween;

      const io = new IntersectionObserver(
        ([entry]) => (entry.isIntersecting ? tween.play() : tween.pause()),
        { threshold: 0 }
      );
      io.observe(el);
      return () => {
        io.disconnect();
        tween.kill();
        tweenRef.current = null;
      };
    },
    { scope: editorRef, dependencies: [device, filteredProjects.length, totalDistance] }
  );

  useEffect(() => {
    speedRef.current = speed;
    tweenRef.current?.timeScale(speed);
  }, [speed]);

  const getTweens = () =>
    stripRef.current ? gsap.getTweensOf(stripRef.current) : [];

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setGrabbing(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    const el = stripRef.current;
    const tween = tweenRef.current ?? (getTweens()[0] as gsap.core.Tween | undefined);
    if (!el || !tween || !totalDistance) return;
    const m41 = new DOMMatrixReadOnly(getComputedStyle(el).transform).m41;
    tween.progress((((-m41 / totalDistance) % 1) + 1) % 1);
    tween.play();
  };

  useEffect(() => {
    if (tool !== "hand" && dragRef.current) {
      dragRef.current = null;
      setGrabbing(false);
      getTweens().forEach((tw) => tw.play());
    }
  }, [tool]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const onDown = (e: Event) => {
      if (!(e.target as HTMLElement)?.closest("[data-page-dropdown]")) {
        setDropdownOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [dropdownOpen]);

  const switchDevice = (next: "desktop" | "mobile") => {
    if (next === device || swapping) return;
    setUserSwitchedDevice(true);
    setDeviceBtn(next);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDevice(next);
      return;
    }
    const token = ++swapTokenRef.current;
    setSwapping(true);
    const preload = preloadFirstShots(filteredProjects, next);
    Promise.all([waitMs(260), Promise.race([preload, waitMs(1200)])]).then(
      () => {
        if (swapTokenRef.current === token) {
          setDevice(next);
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              if (swapTokenRef.current === token) setSwapping(false);
            })
          );
        }
      }
    );
  };

  return (
    <div className="relative">
      <div
        ref={editorRef}
        data-theme={canvasTheme}
        className="hh-editor relative h-[490px] w-full rounded-t-[18px] border border-b-0 border-hairline bg-transparent p-[6px] pb-0 text-left backdrop-blur-[14px] backdrop-saturate-[1.75] backdrop-brightness-[1.45] sm:h-[620px]"
      >
        <div className="relative flex h-full flex-col overflow-hidden rounded-t-[12px] bg-bg/80">
          {/* Top toolbar */}
          <div className="relative z-20 grid grid-cols-[1fr_auto_1fr] items-center rounded-t-[6px] border-b border-hairline bg-bg px-5 py-3">
            <button
              onClick={() => setPanelsOpen((o) => !(o ?? true))}
              aria-expanded={panelsOpen ?? true}
              aria-label={panelsOpen ?? true ? "Collapse panels" : "Expand panels"}
              className="flex w-fit items-center gap-1 rounded-[6px] bg-tint-weak px-2 py-1.5 transition-colors hover:bg-tint"
            >
              <VisuvateMark className="size-[18px] text-fg" />
              <span
                className={`text-fg transition-transform duration-300 ${
                  panelsOpen === false ? "rotate-180" : ""
                }`}
              >
                {ChevronRight("size-3")}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <div className="flex h-[30px] w-[170px] gap-0.5 rounded-[6px] bg-field p-0.5">
                {(["desktop", "mobile"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => switchDevice(mode)}
                    aria-pressed={deviceBtn === mode}
                    aria-label={`${mode} preview`}
                    className={`grid flex-1 place-items-center rounded-[4px] transition-colors ${
                      deviceBtn === mode
                        ? "bg-bg text-fg shadow-[0_1px_2px_var(--vv-raise-shadow)]"
                        : "text-fg-subtle hover:text-fg-muted"
                    }`}
                  >
                    {mode === "desktop" ? (
                      <svg
                        viewBox="0 0 24 24"
                        className="size-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="2" y="3" width="20" height="14" rx="2" />
                        <line x1="8" y1="21" x2="16" y2="21" />
                        <line x1="12" y1="17" x2="12" y2="21" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        className="size-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="5" y="2" width="14" height="20" rx="2" />
                        <path d="M12 18h.01" />
                      </svg>
                    )}
                  </button>
                ))}
              </div>

              <div className="hidden h-[30px] w-[170px] items-center gap-1 rounded-[6px] border border-hairline p-1 sm:flex">
                <span className="flex flex-1 items-center justify-center gap-0.5 text-[12px] leading-none">
                  <span className="text-fg-subtle">w</span>
                  <span className="text-fg tabular-nums">
                    {viewportW || "0000"}px
                  </span>
                </span>
                <span className="text-[14px] leading-none text-fg-subtle">|</span>
                <span className="flex flex-1 items-center justify-center gap-0.5 text-[12px] leading-none text-fg">
                  <svg
                    viewBox="0 0 24 24"
                    className="size-3 text-fg-subtle"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" />
                  </svg>
                  <span className="tabular-nums">100%</span>
                </span>
              </div>
            </div>

            <div className="flex justify-self-end">
              {[
                {
                  src: "/team/avatar-2.58306c73.jpg",
                  alt: "Visuvate team member",
                },
                {
                  src: "/team/avatar-1.0c4e3fc0.jpg",
                  alt: "Visuvate team member",
                },
              ].map((av, idx) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={av.src}
                  src={av.src}
                  alt={av.alt}
                  width={28}
                  height={28}
                  decoding="async"
                  className={`size-7 rounded-full border border-hairline object-cover ${
                    idx ? "-ml-2" : ""
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Canvas + sidebars */}
          <div className="relative flex-1 overflow-hidden">
            {/* Marquee strip */}
            <div
              className={`absolute inset-0 z-0 overflow-hidden transition-[opacity,translate] motion-reduce:transition-none ${
                swapping
                  ? "translate-y-2 opacity-0 duration-[220ms] ease-in"
                  : "translate-y-0 opacity-100 duration-[380ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]"
              } ${
                tool === "hand"
                  ? `pointer-events-auto touch-pan-y select-none ${
                      grabbing ? "cursor-grabbing" : "cursor-grab"
                    }`
                  : ""
              }`}
              style={{ paddingTop: 30 }}
              onPointerDown={(e) => {
                if (tool === "hand" && stripRef.current) {
                  getTweens().forEach((tw) => tw.pause());
                  dragRef.current = {
                    pointer: e.clientX,
                    offset: new DOMMatrixReadOnly(
                      getComputedStyle(stripRef.current).transform
                    ).m41,
                  };
                  setGrabbing(true);
                  e.currentTarget.setPointerCapture(e.pointerId);
                }
              }}
              onPointerMove={(e) => {
                const drag = dragRef.current;
                if (!drag || !stripRef.current) return;
                const dx = e.clientX - drag.pointer;
                if (dx) {
                  drag.pointer = e.clientX;
                  drag.offset += dx;
                  gsap.set(stripRef.current, { x: drag.offset });
                }
              }}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
            >
              <div
                ref={stripRef}
                className="flex w-max will-change-transform"
                style={{ gap: 20 }}
              >
                {[0, 1].map((copy) =>
                  filteredProjects.map((proj, idx) => {
                    const shot = device === "desktop" ? proj.desktop : proj.mobile;
                    if (userSwitchedDevice ? !shot : !proj.desktop) return null;
                    const isEager = copy === 0 && idx < 2;
                    const key = `${copy}-${proj.title}`;
                    const isSelect = tool === "cursor";
                    const isZoom = tool === "zoom";
                    const interactive = isSelect || isZoom;
                    const isHovered = interactive && hoveredCard === key;
                    const imgEl = (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={userSwitchedDevice ? shot! : proj.desktop}
                        srcSet={makeSrcSet(
                          userSwitchedDevice ? shot! : proj.desktop
                        )}
                        sizes={
                          userSwitchedDevice
                            ? "(max-width: 639px) 232px, 700px"
                            : "700px"
                        }
                        alt={copy === 0 ? proj.title : ""}
                        aria-hidden={copy === 1}
                        draggable={false}
                        width={cardSize.w}
                        height={cardSize.h}
                        className="size-full select-none rounded-[8px] object-cover object-top"
                        style={{ WebkitTouchCallout: "none" } as CSSProperties}
                        loading={isEager ? "eager" : "lazy"}
                        decoding="async"
                        fetchPriority={isEager ? "high" : "auto"}
                      />
                    );

                    return (
                      <div
                        key={key}
                        style={
                          userSwitchedDevice
                            ? { width: cardSize.w, height: cardSize.h }
                            : undefined
                        }
                        className={`group group/card relative shrink-0 touch-pan-y rounded-[8px] ${
                          userSwitchedDevice
                            ? ""
                            : "h-[412px] w-[232px] sm:h-[700px] sm:w-[700px] "
                        }${
                          interactive
                            ? `pointer-events-auto ${
                                isSelect ? "cursor-zoom-in" : "cursor-pointer"
                              }`
                            : "pointer-events-none"
                        } ${isHovered ? "z-10" : ""}`}
                        role={isZoom ? "link" : undefined}
                        tabIndex={isZoom && copy === 0 ? 0 : undefined}
                        aria-label={
                          isZoom && copy === 0 ? `Open ${proj.title}` : undefined
                        }
                        onClick={() => {
                          if (isZoom) router.push(`/works/${proj.slug}`);
                        }}
                        onContextMenu={(e) => e.preventDefault()}
                        onKeyDown={(e) => {
                          if (isZoom && e.key === "Enter") {
                            router.push(`/works/${proj.slug}`);
                          }
                        }}
                        onPointerEnter={() => interactive && setHoveredCard(key)}
                        onPointerMove={(e) => {
                          if (!interactive) return;
                          if (
                            holdTimerRef.current &&
                            e.pointerType === "touch" &&
                            Math.hypot(
                              e.clientX - holdOriginRef.current.x,
                              e.clientY - holdOriginRef.current.y
                            ) > 8
                          ) {
                            window.clearTimeout(holdTimerRef.current);
                            holdTimerRef.current = 0;
                          }
                          const rect = e.currentTarget.getBoundingClientRect();
                          e.currentTarget.style.setProperty(
                            "--vv-bx",
                            `${e.clientX - rect.left}px`
                          );
                          e.currentTarget.style.setProperty(
                            "--vv-by",
                            `${e.clientY - rect.top}px`
                          );
                        }}
                        onPointerLeave={() => {
                          window.clearTimeout(holdTimerRef.current);
                          holdTimerRef.current = 0;
                          setHoveredCard((cur) => (cur === key ? null : cur));
                          setPreviewTarget(null);
                          tweenRef.current?.play();
                        }}
                        onPointerDown={(e) => {
                          if (!isSelect) return;
                          const targetEl = e.currentTarget;
                          const pid = e.pointerId;
                          const openPreview = () => {
                            tweenRef.current?.pause();
                            try {
                              targetEl.setPointerCapture(pid);
                            } catch {}
                            setPreviewTarget({
                              title: proj.title,
                              desktop: proj.desktop,
                              mobile: proj.mobile,
                            });
                          };
                          if (e.pointerType === "touch") {
                            holdOriginRef.current = {
                              x: e.clientX,
                              y: e.clientY,
                            };
                            window.clearTimeout(holdTimerRef.current);
                            holdTimerRef.current = window.setTimeout(
                              openPreview,
                              350
                            );
                          } else {
                            openPreview();
                          }
                        }}
                        onPointerUp={() => {
                          window.clearTimeout(holdTimerRef.current);
                          holdTimerRef.current = 0;
                          setPreviewTarget(null);
                          tweenRef.current?.play();
                        }}
                        onPointerCancel={() => {
                          window.clearTimeout(holdTimerRef.current);
                          holdTimerRef.current = 0;
                          setPreviewTarget(null);
                          tweenRef.current?.play();
                        }}
                      >
                        {userSwitchedDevice ? (
                          imgEl
                        ) : (
                          <picture className="contents">
                            {proj.mobile ? (
                              <source
                                media="(max-width: 639px)"
                                srcSet={makeSrcSet(proj.mobile, MOBILE_WIDTHS)}
                                sizes="232px"
                              />
                            ) : null}
                            {imgEl}
                          </picture>
                        )}
                        <BorderShine />
                        <span
                          aria-hidden={true}
                          style={{
                            left: "var(--vv-bx, 50%)",
                            top: "var(--vv-by, 50%)",
                            translate: "-50% 24px",
                          }}
                          className={`pointer-events-none absolute rounded-full bg-blue-700 px-3.5 py-2 text-[12px] leading-none font-medium whitespace-nowrap text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,0.6)] transition-[opacity,scale] duration-200 ease-brand ${
                            isHovered && !previewTarget
                              ? "scale-100 opacity-100"
                              : "scale-90 opacity-0"
                          }`}
                        >
                          {isSelect ? "Press & Hold" : "View Project"}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Left Sidebar */}
            <aside
              aria-hidden={panelsOpen === false}
              inert={panelsOpen === false}
              className={`absolute top-0 bottom-0 left-0 z-10 flex w-[300px] max-w-[85%] flex-col gap-2.5 border-r border-hairline bg-bg pt-3 pr-5 pl-5 will-change-transform ${PANEL_TRANSITION} ${
                panelsOpen === null
                  ? "pointer-events-none -translate-x-full sm:pointer-events-auto sm:translate-x-0"
                  : panelsOpen
                  ? "translate-x-0"
                  : "pointer-events-none -translate-x-full"
              }`}
            >
              <div className="border-b border-hairline pb-3">
                <div className="flex gap-0.5 rounded-[10px] bg-tint-weak p-0.5">
                  {(["Pages", "Layers", "Assets"] as const).map((tab, idx) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      aria-pressed={activeTab === tab}
                      className={`flex-1 rounded-[8px] px-2 py-1.5 text-center text-body-s transition-colors hover:bg-tint hover:text-fg-strong ${
                        activeTab === tab
                          ? "bg-tint font-medium text-fg-strong shadow-[0_1px_2px_var(--vv-raise-shadow)]"
                          : "text-fg-muted"
                      }`}
                    >
                      {lang.tabs[idx]}
                    </button>
                  ))}
                </div>
              </div>

              {activeTab === "Layers" && (
                <>
                  <div
                    data-page-dropdown={true}
                    className="relative border-b border-hairline pb-3"
                  >
                    <button
                      onClick={() => setDropdownOpen((o) => !o)}
                      aria-expanded={dropdownOpen}
                      className="flex w-full items-center gap-2.5 rounded-[8px] bg-tint-weak p-2 text-left text-body-s text-fg transition-colors hover:bg-tint"
                    >
                      {HomeIcon("size-4 text-fg-muted")}
                      {t(selectedPage)}
                      <span className="ml-auto text-fg-subtle">
                        <svg
                          viewBox="0 0 24 24"
                          className="size-3"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M6 9l6 6 6-6" />
                        </svg>
                      </span>
                    </button>

                    {dropdownOpen && (
                      <ul className="absolute inset-x-0 top-[calc(100%-4px)] z-20 flex flex-col gap-0.5 rounded-[8px] border border-hairline bg-bg p-1 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)]">
                        {EDITOR_PAGES.map((pg) => (
                          <li key={pg.label}>
                            <button
                              onClick={() => {
                                setSelectedPage(pg.label);
                                setSelectedLayer(0);
                                setDropdownOpen(false);
                              }}
                              className={`flex w-full items-center gap-2.5 rounded-[6px] p-2 text-left text-body-s transition-colors hover:bg-tint ${
                                selectedPage === pg.label
                                  ? "bg-tint text-fg"
                                  : "text-fg-muted"
                              }`}
                            >
                              {pg.label === "Home"
                                ? HomeIcon("size-4")
                                : FileIcon("size-4")}
                              {t(pg.label)}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <ul className="-mx-1 flex flex-col gap-0.5 overflow-y-auto px-1 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {layers.map((layer, idx) => (
                      <li key={layer}>
                        <button
                          onClick={() => {
                            setSelectedLayer(idx);
                            if (selectedPage === "Home") {
                              document
                                .getElementById(
                                  layers[idx].toLowerCase().replace(/\s+/g, "-")
                                )
                                ?.scrollIntoView({ behavior: "smooth" });
                            }
                          }}
                          className={`flex w-full items-center gap-2.5 rounded-[8px] p-2 text-left text-body-s whitespace-nowrap transition-colors ${
                            selectedLayer === idx
                              ? "bg-blue-700 font-medium text-white"
                              : "text-fg-muted hover:bg-tint-weak hover:text-fg"
                          }`}
                        >
                          <span
                            className={
                              selectedLayer === idx
                                ? "text-white/70"
                                : "text-fg-subtle"
                            }
                          >
                            {ChevronRight("size-2.5")}
                          </span>
                          <svg
                            viewBox="0 0 24 24"
                            className={`size-4 ${
                              selectedLayer === idx
                                ? "text-white"
                                : "text-fg-subtle"
                            }`}
                            fill="currentColor"
                          >
                            <path d="M11.55 2.2a1 1 0 0 1 .9 0l8.6 4.3a.62.62 0 0 1 0 1.11l-8.6 4.3a1 1 0 0 1-.9 0l-8.6-4.3a.62.62 0 0 1 0-1.11l8.6-4.3Z" />
                            <path d="m3.83 11 -.88.44a.62.62 0 0 0 0 1.11l8.6 4.3a1 1 0 0 0 .9 0l8.6-4.3a.62.62 0 0 0 0-1.11L20.17 11l-7.72 3.86a1 1 0 0 1-.9 0L3.83 11Z" />
                            <path d="m3.83 15.7 -.88.44a.62.62 0 0 0 0 1.11l8.6 4.3a1 1 0 0 0 .9 0l8.6-4.3a.62.62 0 0 0 0-1.11l-.88-.44-7.72 3.86a1 1 0 0 1-.9 0L3.83 15.7Z" />
                          </svg>
                          {t(layer)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {activeTab === "Pages" && (
                <ul className="-mx-1 flex flex-col gap-0.5 overflow-y-auto px-1 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {EDITOR_PAGES.map((pg) => (
                    <li key={pg.label}>
                      <Link
                        href={pg.href}
                        className={`flex items-center gap-2.5 rounded-[8px] p-2 text-body-s transition-colors hover:bg-tint ${
                          pg.label === "Home"
                            ? "bg-tint-weak text-fg"
                            : "text-fg-muted"
                        }`}
                      >
                        {pg.label === "Home"
                          ? HomeIcon("size-4")
                          : FileIcon("size-4 text-fg-subtle")}
                        {t(pg.label)}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              {activeTab === "Assets" && (
                <ul className="grid auto-rows-max grid-cols-2 content-start gap-2 overflow-y-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {filteredProjects.map((proj) => (
                    <li
                      key={proj.title}
                      className="overflow-hidden rounded-[8px] border border-hairline"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={proj.desktop}
                        alt={proj.title}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="aspect-[4/3] w-full object-cover object-top"
                      />
                    </li>
                  ))}
                </ul>
              )}
            </aside>

            {/* Right Sidebar */}
            <aside
              aria-hidden={panelsOpen === false}
              inert={panelsOpen === false}
              className={`absolute top-0 right-0 bottom-0 z-10 hidden w-[300px] overflow-hidden border-l border-hairline bg-bg will-change-transform min-[981px]:block ${PANEL_TRANSITION} ${
                panelsOpen === false
                  ? "pointer-events-none translate-x-full"
                  : "translate-x-0"
              }`}
            >
              <RightInspector t={t} />
            </aside>
          </div>
        </div>

        <span
          aria-hidden={true}
          className="pointer-events-none absolute top-[18px] bottom-0 left-[5px] w-[2px] bg-bg"
        />
        <span
          aria-hidden={true}
          className="pointer-events-none absolute top-[18px] bottom-0 right-[5px] w-[2px] bg-bg"
        />
      </div>

      {/* Bottom floating canvas toolbar */}
      <div className="hh-editor pointer-events-none absolute inset-x-0 bottom-4 z-30 flex justify-center">
        <div
          role="toolbar"
          aria-label="Canvas tools"
          className="pointer-events-auto flex gap-1 rounded-[10px] border border-hairline bg-bg p-[5px]"
        >
          {TOOLS.map((tl) => (
            <ToolTip key={tl.id} text={tl.tip}>
              <button
                onClick={() => setTool(tl.id)}
                aria-pressed={tool === tl.id}
                aria-label={tl.label}
                className={`grid size-10 place-items-center rounded-[6px] transition-colors ${
                  tool === tl.id
                    ? "bg-blue-500 text-white"
                    : "text-fg hover:bg-tint"
                }`}
              >
                {tl.icon("size-6")}
              </button>
            </ToolTip>
          ))}

          <ToolTip text="Marquee speed">
            <button
              onClick={() => setSpeedIdx((i) => (i + 1) % SPEEDS.length)}
              aria-label={`Ticker speed, ${speed}x`}
              className="grid size-10 place-items-center rounded-[6px] text-[13px] leading-none font-semibold text-fg transition-colors hover:bg-tint"
            >
              {speed}X
            </button>
          </ToolTip>

          <ToolTip text="Canvas theme">
            <button
              onClick={() =>
                switchCanvasTheme(canvasTheme === "dark" ? "light" : "dark")
              }
              aria-label={`Canvas theme, ${canvasTheme}`}
              className="grid size-10 place-items-center rounded-[6px] text-fg transition-colors hover:bg-tint"
            >
              {canvasTheme === "light" ? (
                <svg
                  viewBox="0 0 24 24"
                  className="size-6"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2"
                >
                  <path d="M12 4V3m5.657 3.343l.707-.707M20 12h1m-3.343 5.657l.707.707M12 20v1m-5.657-3.343l-.707.707M4 12H3m3.343-5.657l-.707-.707M17 12a5 5 0 1 1-10 0a5 5 0 0 1 10 0Z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="size-6" fill="currentColor">
                  <path d="m13.38 4.121l-.91.412a1 1 0 0 1 1.082-1.397zM14 7h1zm-9.879 6.38l-.985.171a1 1 0 0 1 1.397-1.082zM20 12h1zm-6.62-7.879l.912-.412A8 8 0 0 1 15 7h-2c0-.88-.19-1.715-.53-2.467zM14 7h1a8 8 0 0 1-8 8v-2a6 6 0 0 0 6-6zm-7 7v1a8 8 0 0 1-3.29-.709l.411-.911l.412-.911A6 6 0 0 0 7 13zm-2.879-.62l.985-.171A7 7 0 0 0 12 19v2c-4.443 0-8.128-3.218-8.864-7.449zM12 20v-1a7 7 0 0 0 7-7h2a9 9 0 0 1-9 9zm8-8h-1a7 7 0 0 0-5.79-6.894l.17-.985l.172-.985C17.782 3.872 21 7.558 21 12z" />
                </svg>
              )}
            </button>
          </ToolTip>

          <ToolTip
            text={
              langTipOpen
                ? LANG_NAMES[lang.code] ?? lang.code
                : "Interface language"
            }
            open={langTipOpen}
          >
            <button
              onClick={() => {
                setLangIdx((i) => (i + 1) % LANGS.length);
                setLangTipOpen(true);
                window.clearTimeout(langTimerRef.current);
                langTimerRef.current = window.setTimeout(
                  () => setLangTipOpen(false),
                  1400
                );
              }}
              aria-label={`Interface language, ${lang.code}`}
              className="grid size-10 place-items-center rounded-[6px] text-fg transition-colors hover:bg-tint"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 5.828h2.7m3.3 0H9.5m-1.8 0h1.8m-1.8 0V5m1.8.828c-.316 1.131-.98 2.201-1.736 3.141M5.836 11a19 19 0 0 0 1.928-2.03m0 0c-.385-.453-.925-1.184-1.08-1.515m1.08 1.514l1.157 1.203M13.5 19l.833-2m4.167 2l-.833-2m-3.334 0L16 13l1.667 4m-3.334 0h3.334"
                />
                <path
                  strokeLinecap="round"
                  d="M14 10V8c0-2.828 0-4.243-.879-5.121C12.243 2 10.828 2 8 2s-4.243 0-5.121.879C2 3.757 2 5.172 2 8s0 4.243.879 5.121C3.757 14 5.172 14 8 14h2"
                />
                <path d="M10 16c0-2.828 0-4.243.879-5.121C11.757 10 13.172 10 16 10s4.243 0 5.121.879C22 11.757 22 13.172 22 16s0 4.243-.879 5.121C20.243 22 18.828 22 16 22s-4.243 0-5.121-.879C10 20.243 10 18.828 10 16Z" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 16.5c0 1.404 0 2.107.337 2.611a2 2 0 0 0 .552.552C5.393 20 6.096 20 7.5 20M20 7.5c0-1.404 0-2.107-.337-2.611a2 2 0 0 0-.552-.552C18.607 4 17.904 4 16.5 4"
                />
              </svg>
            </button>
          </ToolTip>
        </div>
      </div>

      <PreviewOverlay target={previewTarget} />
    </div>
  );
}

function ProximityBadge({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let pointer: { x: number; y: number } | null = null;
    let inView = true;
    let glow = 0;
    let mx = el.offsetWidth / 2;
    let my = el.offsetHeight / 2;
    let radius = 72;

    const tick = () => {
      const rect = el.getBoundingClientRect();
      let tGlow = 0;
      let tMx = mx;
      let tMy = my;
      let tR = radius;
      if (pointer && inView) {
        const dist = Math.hypot(
          Math.max(rect.left - pointer.x, 0, pointer.x - rect.right),
          Math.max(rect.top - pointer.y, 0, pointer.y - rect.bottom)
        );
        const f = Math.max(0, 1 - dist / 260);
        tGlow = f * f * (3 - 2 * f);
        tMx = pointer.x - rect.left;
        tMy = pointer.y - rect.top;
        tR = Math.min(Math.max(72 + 0.9 * dist, 72), 340);
      }
      glow += (tGlow - glow) * 0.14;
      mx += (tMx - mx) * 0.14;
      my += (tMy - my) * 0.14;
      radius += (tR - radius) * 0.14;

      el.style.setProperty("--glow", glow.toFixed(4));
      el.style.setProperty("--mx", `${mx.toFixed(1)}px`);
      el.style.setProperty("--my", `${my.toFixed(1)}px`);
      el.style.setProperty("--r", `${radius.toFixed(1)}px`);

      if (tGlow === 0 && glow < 0.002) {
        el.style.setProperty("--glow", "0");
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      start();
    };
    const onLeave = () => {
      pointer = null;
      start();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!inView) onLeave();
    });
    io.observe(el);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <p
      ref={ref}
      className="hh-badge relative isolate mb-5 inline-flex items-center rounded-full border border-line px-4 py-2 text-body-s font-medium"
    >
      <span
        aria-hidden={true}
        className="pointer-events-none absolute -inset-[90px] -z-30"
        style={{
          opacity: "calc(var(--glow, 0) * 0.85)",
          WebkitMaskImage:
            "radial-gradient(var(--r, 46px) circle at calc(var(--mx, 50%) + 90px) calc(var(--my, 50%) + 90px), #000, rgba(0,0,0,0.45) 35%, transparent 70%)",
          maskImage:
            "radial-gradient(var(--r, 46px) circle at calc(var(--mx, 50%) + 90px) calc(var(--my, 50%) + 90px), #000, rgba(0,0,0,0.45) 35%, transparent 70%)",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
        }}
      >
        <span
          className="absolute inset-[90px] rounded-full"
          style={{ background: "var(--color-blue-500)", filter: "blur(24px)" }}
        />
      </span>
      <span
        aria-hidden={true}
        className="pointer-events-none absolute inset-0 -z-20 rounded-full bg-bg"
      />
      <span
        aria-hidden={true}
        className="pointer-events-none absolute inset-0 -z-10 rounded-full"
        style={{
          opacity: "var(--glow, 0)",
          background:
            "radial-gradient(var(--r, 46px) circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--color-blue-500) 22%, transparent), transparent 72%)",
        }}
      />
      <span
        aria-hidden={true}
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          opacity: "var(--glow, 0)",
          padding: 1,
          background:
            "radial-gradient(calc(var(--r, 46px) * 1.15) circle at var(--mx, 50%) var(--my, 50%), var(--color-blue-300), color-mix(in srgb, var(--color-blue-500) 55%, transparent) 45%, transparent 70%)",
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          maskComposite: "exclude",
        }}
      />
      {children}
    </p>
  );
}

function PulseBars({
  numBars = 15,
  gradientFrom = "#0099FF",
  gradientTo = "transparent",
  animationDuration = 2,
  className = "",
}: {
  numBars?: number;
  gradientFrom?: string;
  gradientTo?: string;
  animationDuration?: number;
  className?: string;
}) {
  return (
    <>
      <style>{`
        @keyframes vvPulseBar {
          0% { transform: scaleY(var(--initial-scale)); }
          100% { transform: scaleY(calc(var(--initial-scale) * 0.7)); }
        }
        @media (prefers-reduced-motion: reduce) {
          .vv-gradient-bar { animation: none !important; }
        }
      `}</style>
      <div className={`absolute inset-0 z-0 overflow-hidden ${className}`}>
        <div
          className="flex h-full"
          style={{
            width: "100%",
            transform: "translateZ(0)",
            backfaceVisibility: "hidden",
            WebkitFontSmoothing: "antialiased",
          }}
        >
          {Array.from({ length: numBars }).map((_, idx) => {
            const pct =
              30 + 70 * Math.pow(2 * Math.abs(idx / (numBars - 1) - 0.5), 1.2);
            return (
              <div
                key={idx}
                className="vv-gradient-bar"
                style={
                  {
                    flex: `1 0 calc(100% / ${numBars})`,
                    maxWidth: `calc(100% / ${numBars})`,
                    height: "100%",
                    background: `linear-gradient(to top, ${gradientFrom}, ${gradientTo})`,
                    transform: `scaleY(${pct / 100})`,
                    transformOrigin: "bottom",
                    transition: "transform 0.5s ease-in-out",
                    animation: `vvPulseBar ${animationDuration}s ease-in-out infinite alternate`,
                    animationDelay: `${0.1 * idx}s`,
                    outline: "1px solid rgba(0, 0, 0, 0)",
                    boxSizing: "border-box",
                    "--initial-scale": pct / 100,
                  } as CSSProperties
                }
              />
            );
          })}
        </div>
      </div>
    </>
  );
}

let isFirstHeroMount = true;

export default function HeroSection({ projects }: { projects: HeroProject[] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [preloaderDone, setPreloaderDone] = useState(false);

  useEffect(() => {
    if (
      document.documentElement.hasAttribute("data-preloader-done") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setPreloaderDone(true);
      return;
    }
    const onDone = () => setPreloaderDone(true);
    window.addEventListener("vv:preloader-done", onDone, { once: true });
    const safety = window.setTimeout(onDone, 5500);
    return () => {
      window.removeEventListener("vv:preloader-done", onDone);
      window.clearTimeout(safety);
    };
  }, []);

  useGSAP(
    () => {
      if (!preloaderDone) return;

      if (window.matchMedia("(pointer: coarse)").matches) {
        isFirstHeroMount = false;
        document.documentElement.removeAttribute("data-intro");
        document.documentElement.setAttribute("data-hero-ready", "");
        window.dispatchEvent(new Event("vv:hero-ready"));
        return;
      }

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        isFirstHeroMount = false;

        gsap.set(".hh-line", { autoAlpha: 0 });
        gsap
          .timeline({
            delay: 0.08,
            defaults: { ease: "power3.out" },
            onComplete: () => {
              document.documentElement.setAttribute("data-hero-ready", "");
              window.dispatchEvent(new Event("vv:hero-ready"));
            },
          })
          .from(".hh-badge", { opacity: 0, y: 16, duration: 0.6 })
          .from(".hh-sub, .hh-ctas", { opacity: 0, y: 20, duration: 0.8, stagger: 0.1 }, 0.5)
          .fromTo(
            ".hh-editor",
            { opacity: 0 },
            { opacity: 1, duration: 0.5, ease: "power1.out" },
            0.7
          )
          .fromTo(
            ".hh-editor",
            { y: 72, scale: 0.985, transformOrigin: "50% 100%", willChange: "transform" },
            { y: 0, scale: 1, duration: 1.4, ease: "expo.out", clearProps: "willChange" },
            0.7
          )
          .from(".hh-blob", { opacity: 0, duration: 1.6, ease: "power2.out" }, 1.85);

        document.documentElement.removeAttribute("data-intro");

        let split: SplitText | null = null;
        document.fonts.ready.then(() => {
          const lines = gsap.utils.toArray<HTMLElement>(".hh-line");
          const h1 = lines[0]?.closest("h1");
          h1?.setAttribute(
            "aria-label",
            lines.map((l) => l.textContent?.trim() ?? "").join(" ")
          );
          split = SplitText.create(".hh-line", {
            type: "words,chars",
            aria: "none",
            tag: "span",
          });
          lines.forEach((l) => l.setAttribute("aria-hidden", "true"));
          gsap.set(".hh-line", { autoAlpha: 1 });
          gsap.from(split.chars, {
            opacity: 0,
            yPercent: 45,
            filter: "blur(7px)",
            duration: 0.7,
            stagger: 0.017,
            delay: 0.12,
            ease: "power2.out",
            clearProps: "filter",
            onComplete: () => split?.revert(),
          });
        });

        return () => split?.revert();
      });
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [preloaderDone] }
  );

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="hh-stage relative isolate overflow-hidden pt-[clamp(120px,14vh,168px)] text-center"
    >
      <div
        aria-hidden={true}
        className="hh-blob pointer-events-none absolute inset-0 -z-10"
      >
        <PulseBars numBars={15} />
      </div>

      <div className="mx-auto max-w-[1440px] px-6 md:px-8">
        <ProximityBadge>Design In Details</ProximityBadge>
        <h1
          className="mb-6 font-display text-[clamp(48px,6.4vw,92px)] leading-[1] font-medium tracking-[-0.06em]"
          style={{ fontFeatureSettings: "'ss02' 1" }}
        >
          <span className="hh-line block">
            Crafted <span className="vv-accent">Websites</span>
          </span>
          <span className="hh-line block">
            <span className="vv-accent-roman">Lasting</span> Impressions
          </span>
        </h1>
        <p className="hh-sub mb-9 text-lead text-fg-muted">
          Premium websites crafted for bold brands.
        </p>
        <div className="hh-ctas mb-[60px] flex flex-wrap justify-center gap-2.5">
          <Link
            href="/contact"
            className="inline-flex items-center rounded-full border border-transparent bg-fg px-[15px] py-[9px] text-[14px] leading-none font-medium text-bg transition-colors hover:bg-fg-strong"
          >
            <RollText text="Get in touch" />
          </Link>
          <Link
            href="/works"
            className="inline-flex items-center rounded-full border border-line-strong px-[15px] py-[9px] text-[14px] leading-none font-medium transition-colors hover:border-fg-subtle hover:bg-surface"
          >
            <RollText text="See our work" />
          </Link>
        </div>

        <HeroEditor projects={projects} />
      </div>

      <div
        aria-hidden={true}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[200px] bg-gradient-to-b from-bg/0 to-bg"
      />
    </section>
  );
}

