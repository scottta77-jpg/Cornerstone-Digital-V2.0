"use client";

import { useCallback, useEffect, useRef, useState, type MutableRefObject } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { FluidShader } from "@/components/FluidShader";
import RollText from "@/components/RollText";
import { CardGrid, WorkCard } from "@/components/WorkCard";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export interface CoilWorkItem {
  title: string;
  slug: string;
  image: string;
}

const PITCH = 30 / 14;
const END_THRESHOLD = 0.985 - 2 / 14;
type CoilGL = WebGLRenderingContext | WebGL2RenderingContext;
const contextReleaseTimers = new WeakMap<HTMLCanvasElement, number>();

function releaseContextLater(canvas: HTMLCanvasElement, gl: CoilGL) {
  // React can immediately set up the same canvas again during an effect replay.
  const timer = window.setTimeout(() => {
    if (contextReleaseTimers.get(canvas) !== timer) return;
    contextReleaseTimers.delete(canvas);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.width = 1;
    canvas.height = 1;
  }, 0);
  contextReleaseTimers.set(canvas, timer);
}

const DARK_COLORS: [number, number, number][] = [
  [0, 0, 0],
  [0, 0.36, 0.6],
  [0, 0.6, 1],
  [0.72, 0.96, 1],
];
const LIGHT_COLORS: [number, number, number][] = [
  [1, 1, 1],
  [0.8, 0.925, 1],
  [0.239, 0.694, 1],
  [0, 0.6, 1],
];

const COIL_VERT = `
  precision highp float;
  attribute vec3 position;
  attribute vec2 uv;
  uniform mat4 modelMatrix;
  uniform mat4 viewMatrix;
  uniform mat4 projectionMatrix;
  uniform float poleFlare;
  uniform float wind;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);

    float yDist = worldPos.y;
    vec2 outward = normalize(worldPos.xz);
    float expansion = (yDist * yDist) * poleFlare;
    worldPos.xz += outward * expansion;

    float windFlutter = sin(vUv.x * 3.1415) * wind * 30.0;
    worldPos.y -= windFlutter;
    worldPos.xz -= outward * (vUv.y - 0.5) * wind * 20.0;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const COIL_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D map;
  uniform vec2 planeSize;
  uniform float borderRadius;
  uniform float opacity;
  uniform float imageAspect;

  void main() {
    vec2 px = vUv * planeSize;
    vec2 halfSize = planeSize * 0.5;

    vec2 d = abs(px - halfSize) - halfSize + vec2(borderRadius);
    float dist = length(max(d, 0.0)) - borderRadius;
    float edgeWidth = 0.02;
    float alpha = 1.0 - smoothstep(-edgeWidth, edgeWidth, dist);
    if (alpha < 0.01) discard;

    float pa = planeSize.x / planeSize.y;
    vec2 tuv = vUv;
    if (imageAspect > pa) {
      tuv.x = 0.5 + (vUv.x - 0.5) * (pa / imageAspect);
    } else {
      tuv.y = 1.0 - (1.0 - vUv.y) * (imageAspect / pa);
    }

    vec4 texColor = texture2D(map, tuv);
    gl_FragColor = vec4(texColor.rgb, texColor.a * alpha * opacity);
  }
`;

function perspectiveMatrix(fovDeg: number, aspect: number, near: number, far: number) {
  const f = 1 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function compileShader(
  gl: CoilGL,
  type: number,
  source: string
) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function CoilCanvas({
  items,
  progressRef,
  onUnavailable,
}: {
  items: CoilWorkItem[];
  progressRef: MutableRefObject<number>;
  onUnavailable: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pendingRelease = contextReleaseTimers.get(canvas);
    if (pendingRelease !== undefined) window.clearTimeout(pendingRelease);
    contextReleaseTimers.delete(canvas);
    const count = items.length;
    let gl: CoilGL | null;
    try {
      const attributes = { alpha: true, antialias: true, premultipliedAlpha: false };
      gl = (canvas.getContext("webgl2", attributes) ?? canvas.getContext("webgl", attributes)) as CoilGL | null;
    } catch {
      onUnavailable();
      return;
    }
    if (!gl || gl.isContextLost()) {
      onUnavailable();
      return;
    }

    const isWebGL2 =
      typeof WebGL2RenderingContext !== "undefined" &&
      gl instanceof WebGL2RenderingContext;

    const prog = gl.createProgram();
    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, COIL_VERT);
    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, COIL_FRAG);
    if (!prog || !vertexShader || !fragmentShader) {
      if (vertexShader) gl.deleteShader(vertexShader);
      if (fragmentShader) gl.deleteShader(fragmentShader);
      if (prog) gl.deleteProgram(prog);
      releaseContextLater(canvas, gl);
      onUnavailable();
      return;
    }
    gl.attachShader(prog, vertexShader);
    gl.attachShader(prog, fragmentShader);
    gl.linkProgram(prog);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      releaseContextLater(canvas, gl);
      onUnavailable();
      return;
    }
    gl.useProgram(prog);

    const attribs = {
      position: gl.getAttribLocation(prog, "position"),
      uv: gl.getAttribLocation(prog, "uv"),
    };
    const uniforms = {
      model: gl.getUniformLocation(prog, "modelMatrix"),
      view: gl.getUniformLocation(prog, "viewMatrix"),
      projection: gl.getUniformLocation(prog, "projectionMatrix"),
      poleFlare: gl.getUniformLocation(prog, "poleFlare"),
      wind: gl.getUniformLocation(prog, "wind"),
      map: gl.getUniformLocation(prog, "map"),
      planeSize: gl.getUniformLocation(prog, "planeSize"),
      borderRadius: gl.getUniformLocation(prog, "borderRadius"),
      opacity: gl.getUniformLocation(prog, "opacity"),
      imageAspect: gl.getUniformLocation(prog, "imageAspect"),
    };

    // Build curved cylinder strip geometry (16x64 grid)
    const arcSpan = 5 / 7.7;
    const thetaStart = Math.PI / 2 - arcSpan / 2;
    const thetaEnd = thetaStart + arcSpan;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];

    for (let y = 0; y <= 16; y++) {
      const v = y / 16;
      const py = -(3.75 * v) + 1.875;
      for (let x = 0; x <= 64; x++) {
        const u = x / 64;
        const theta = thetaStart + u * arcSpan;
        positions.push(7.7 * Math.sin(theta), py, 7.7 * Math.cos(theta));
        uvs.push(u, 1 - v);
      }
    }
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 64; x++) {
        const a = 65 * y + x;
        const b = 65 * (y + 1) + x;
        const c = 65 * (y + 1) + x + 1;
        const d = 65 * y + x + 1;
        indices.push(a, b, d, b, c, d);
      }
    }

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(attribs.position);
    gl.vertexAttribPointer(attribs.position, 3, gl.FLOAT, false, 0, 0);

    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(attribs.uv);
    gl.vertexAttribPointer(attribs.uv, 2, gl.FLOAT, false, 0, 0);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      gl.STATIC_DRAW
    );

    gl.uniform1f(uniforms.poleFlare, 0.028);
    gl.uniform2f(uniforms.planeSize, 5, 3.75);
    gl.uniform1f(uniforms.borderRadius, 0.2);
    gl.uniform1i(uniforms.map, 0);

    const viewMat = new Float32Array(16);
    viewMat[0] = viewMat[5] = viewMat[10] = viewMat[15] = 1;
    viewMat[14] = -22;
    gl.uniformMatrix4fv(uniforms.view, false, viewMat);

    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(
      gl.SRC_ALPHA,
      gl.ONE_MINUS_SRC_ALPHA,
      gl.ONE,
      gl.ONE_MINUS_SRC_ALPHA
    );
    gl.disable(gl.CULL_FACE);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);

    const textures: (WebGLTexture | null)[] = Array(count).fill(null);
    const aspects = new Float32Array(count).fill(5 / 3.75);
    const fadeIn = new Float32Array(count);
    const anisoExt = gl.getExtension("EXT_texture_filter_anisotropic");
    const imgs: HTMLImageElement[] = [];
    let alive = true;

    items.forEach((item, idx) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => {
        if (!alive || gl.isContextLost()) return;
        const tex = gl.createTexture();
        if (!tex) {
          onUnavailable();
          return;
        }
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        const isPOT =
          (img.width & (img.width - 1)) === 0 &&
          (img.height & (img.height - 1)) === 0;
        if (isWebGL2 || isPOT) {
          gl.texParameteri(
            gl.TEXTURE_2D,
            gl.TEXTURE_MIN_FILTER,
            gl.LINEAR_MIPMAP_LINEAR
          );
          gl.generateMipmap(gl.TEXTURE_2D);
        } else {
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        }
        if (anisoExt) {
          gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        }
        textures[idx] = tex;
        aspects[idx] = img.width / img.height;
      };
      img.src = item.image;
      imgs.push(img);
    });

    let projMat = perspectiveMatrix(45, 1, 0.1, 1000);
    let clientW = 1;
    let clientH = 1;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      clientW = canvas.clientWidth || 1;
      clientH = canvas.clientHeight || 1;
      const rw = Math.round(clientW * dpr);
      const rh = Math.round(clientH * dpr);
      if (canvas.width !== rw || canvas.height !== rh) {
        canvas.width = rw;
        canvas.height = rh;
      }
      gl.viewport(0, 0, rw, rh);
      projMat = perspectiveMatrix(45, clientW / clientH, 0.1, 1000);
      gl.uniformMatrix4fv(uniforms.projection, false, projMat);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let smoothP = progressRef.current;
    let windVel = 0;
    let lastTime = performance.now();
    let raf = 0;
    let inView = true;

    const slots = Array.from({ length: 14 }, () => ({
      idx: 0,
      y: 0,
      u: 0,
      opacity: 0,
      active: false,
    }));
    const order = slots.map((_, i) => i);
    const modelMat = new Float32Array(16);

    const buildModel = (out: Float32Array, y: number, angle: number) => {
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      out.fill(0);
      out[0] = c;
      out[2] = -s;
      out[5] = 1;
      out[8] = s;
      out[10] = c;
      out[13] = y;
      out[15] = 1;
      return out;
    };

    const tick = (now: number) => {
      if (!alive || gl.isContextLost()) {
        raf = 0;
        return;
      }
      raf = inView ? requestAnimationFrame(tick) : 0;
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const alpha = 1 - Math.exp(-6 * dt);
      const prevP = smoothP;
      smoothP += (progressRef.current - smoothP) * alpha;
      windVel = Math.max(-0.007, Math.min(0.007, 0.8 * windVel + (smoothP - prevP) * 0.2));

      for (let i = 0; i < count; i++) {
        if (textures[i] && fadeIn[i] < 1) {
          fadeIn[i] = Math.min(1, fadeIn[i] + dt / 0.35);
        }
      }

      for (let i = 0; i < 14; i++) {
        const raw = i / 14 + smoothP;
        const floor = Math.floor(raw);
        const frac = raw - floor;
        const itemIdx = count ? (((7 - i + 14 * floor) % count) + count) % count : 0;
        let edgeFade = 1;
        if (frac < 0.25) edgeFade = frac / 0.25;
        else if (frac > 0.75) edgeFade = (1 - frac) / 0.25;
        const slot = slots[i];
        slot.idx = itemIdx;
        slot.opacity = Math.sin((Math.PI / 2) * edgeFade) * (fadeIn[itemIdx] ?? 0);
        slot.y = (frac - 0.5) * PITCH * 14;
        slot.u = frac * Math.PI * 2 * 1.5;
        slot.active = -Math.sin(slot.u) > 0.55 && slot.opacity > 0.5;
      }

      order.sort((a, b) => -Math.sin(slots[a].u) - -Math.sin(slots[b].u));
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(uniforms.wind, 0.5 * windVel);

      for (const sIdx of order) {
        const slot = slots[sIdx];
        const tex = textures[slot.idx];
        if (!tex || slot.opacity <= 0.001) continue;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1f(uniforms.imageAspect, aspects[slot.idx]);
        gl.uniform1f(uniforms.opacity, slot.opacity);
        gl.uniformMatrix4fv(uniforms.model, false, buildModel(modelMat, slot.y, slot.u));
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }
    };
    raf = requestAnimationFrame(tick);

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !raf) {
        smoothP = progressRef.current;
        windVel = 0;
        lastTime = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(canvas);

    // Hit testing on front curved planes
    const corners: [number, number, number][] = [
      [7.7 * Math.sin(thetaStart), 1.875, 7.7 * Math.cos(thetaStart)],
      [7.7 * Math.sin(thetaEnd), 1.875, 7.7 * Math.cos(thetaEnd)],
      [7.7 * Math.sin(thetaEnd), -1.875, 7.7 * Math.cos(thetaEnd)],
      [7.7 * Math.sin(thetaStart), -1.875, 7.7 * Math.cos(thetaStart)],
    ];
    const project = (pt: [number, number, number], y: number, angle: number): [number, number] => {
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const wx = c * pt[0] + s * pt[2];
      const wy = pt[1] + y;
      const wz = -s * pt[0] + c * pt[2] - 22;
      const px = projMat[0] * wx;
      const py = projMat[5] * wy;
      const denom = -wz;
      return [((px / denom + 1) / 2) * clientW, ((1 - py / denom) / 2) * clientH];
    };
    const pointInConvexQuad = (p: [number, number], quad: [number, number][]) => {
      let sign = 0;
      for (let i = 0; i < quad.length; i++) {
        const a = quad[i];
        const b = quad[(i + 1) % quad.length];
        const cross = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
        const s = cross > 0 ? 1 : cross < 0 ? -1 : 0;
        if (s !== 0) {
          if (sign === 0) sign = s;
          else if (sign !== s) return false;
        }
      }
      return true;
    };
    const hitTest = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const pt: [number, number] = [e.clientX - rect.left, e.clientY - rect.top];
      for (const slot of slots) {
        if (slot.active && pointInConvexQuad(pt, corners.map((c) => project(c, slot.y, slot.u)))) {
          return items[slot.idx];
        }
      }
      return null;
    };

    const onMove = (e: PointerEvent) => {
      canvas.style.cursor = hitTest(e) ? "pointer" : "";
    };
    const onClick = (e: MouseEvent) => {
      const hit = hitTest(e);
      if (hit) router.push(`/works/${hit.slug}`);
    };
    const onLeave = () => {
      canvas.style.cursor = "";
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      onUnavailable();
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("webglcontextlost", onLost);
      for (const img of imgs) img.src = "";
      for (const tex of textures) if (tex) gl.deleteTexture(tex);
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteProgram(prog);
      releaseContextLater(canvas, gl);
    };
  }, [items, progressRef, router, onUnavailable]);

  return (
    <>
      <canvas
        ref={canvasRef}
        data-work-coil=""
        aria-hidden={true}
        className="absolute inset-0 block h-full w-full"
      />
      <nav aria-label="Featured work" className="sr-only">
        <ul>
          {items.map((item) => (
            <li key={item.slug}>
              <a href={`/works/${item.slug}`}>{item.title}</a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

export default function WorksCoilSection({ items }: { items: CoilWorkItem[] }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef(0);
  const [atEnd, setAtEnd] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const showProjectCards = useCallback(() => setUnavailable(true), []);

  // Lazy mount WebGL canvas when approaching viewport
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setMounted(true);
      return;
    }
    let handle = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const activate = () => setMounted(true);
        handle =
          typeof window.requestIdleCallback === "function"
            ? window.requestIdleCallback(activate, { timeout: 500 })
            : window.setTimeout(activate, 50);
      },
      { rootMargin: "100% 0px" }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (handle) {
        if (typeof window.cancelIdleCallback === "function") {
          window.cancelIdleCallback(handle);
        } else {
          window.clearTimeout(handle);
        }
      }
    };
  }, []);

  const [theme, setTheme] = useState<"dark" | "light">("dark");
  useEffect(() => {
    const read = () =>
      setTheme(
        document.documentElement.getAttribute("data-theme") === "light"
          ? "light"
          : "dark"
      );
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => mo.disconnect();
  }, []);

  const isLight = theme === "light";

  useGSAP(
    () => {
      if (unavailable) return;
      const updateEnd = () => setAtEnd(progressRef.current > END_THRESHOLD);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: reduce)", () => {
        progressRef.current = 0.4;
        updateEnd();
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
            updateEnd();
          },
        });
        return () => st.kill();
      });
      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [items.length, unavailable], revertOnUpdate: true }
  );

  if (unavailable) {
    return (
      <section id="works" ref={sectionRef} aria-labelledby="works-fallback-heading" className="relative z-0 bg-bg pt-20 text-fg" data-works-fallback="">
        <h2 id="works-fallback-heading" className="mb-10 text-center font-display text-[clamp(44px,7vw,104px)] leading-none tracking-[-0.05em]">
          Our <span className="vv-accent">Works</span>
        </h2>
        <nav aria-label="Featured work">
          <CardGrid>
            {items.map((item) => (
              <WorkCard key={item.slug} href={`/works/${item.slug}`} image={item.image} title={item.title} action="View project" />
            ))}
          </CardGrid>
        </nav>
        <div className="pb-20 text-center">
          <Link href="/works" className="rounded-full bg-fg px-7 py-3 text-bg">View all works</Link>
        </div>
      </section>
    );
  }

  return (
    <section
      id="works"
      ref={sectionRef}
      className="relative z-0 text-fg"
      style={{ marginTop: -820 }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div
          aria-hidden={true}
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <FluidShader
            className="size-full"
            colors={isLight ? LIGHT_COLORS : DARK_COLORS}
            colorCount={4}
          />
        </div>

        <div className="absolute inset-0 z-0 grid place-items-center px-6 md:px-8">
          <h2
            className={`text-center font-display text-[clamp(56px,10vw,150px)] leading-[1] font-medium tracking-[-0.05em] transition-opacity duration-500 ease-brand ${
              atEnd ? "opacity-0" : "opacity-100"
            }`}
          >
            Our <span className="vv-accent">Works</span>
          </h2>
        </div>

        <div ref={mountRef} className="absolute inset-0 z-10">
          {mounted ? (
            <CoilCanvas items={items} progressRef={progressRef} onUnavailable={showProjectCards} />
          ) : null}
        </div>

        <span
          aria-hidden={true}
          className={`pointer-events-none absolute inset-0 z-[15] transition-[opacity,background-color] duration-500 ease-brand ${
            isLight ? "bg-white/75" : "bg-black/70"
          } ${atEnd ? "opacity-100" : "opacity-0"}`}
        />

        <div
          className={`absolute inset-0 z-20 grid place-items-center px-6 md:px-8 ${
            atEnd ? "" : "pointer-events-none"
          }`}
        >
          <Link
            href="/works"
            aria-hidden={!atEnd}
            tabIndex={atEnd ? undefined : -1}
            className={`transition-opacity duration-500 ease-brand ${
              atEnd ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            <span className="inline-flex font-display text-[clamp(44px,7vw,104px)] leading-[1] font-medium tracking-[-0.05em]">
              <span className="vv-accent">
                <RollText text="View all" />
              </span>
            </span>
          </Link>
        </div>
      </div>

      <div
        aria-hidden={true}
        className="works-scroll-room"
        style={{ height: `${Math.round(120 + 30 * items.length)}vh` }}
      />
    </section>
  );
}

