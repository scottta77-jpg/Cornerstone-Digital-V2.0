"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import MarkerText from "./MarkerText";
import ScrollRuler from "./ScrollRuler";
import {
  createFrameBudget,
  createWebGLRenderer,
  disposeWebGLRenderer,
  FILM_WAVES_GLSL,
  FilmWaveController,
} from "./webglUtils";

export interface CurvedProjectItem {
  name: string;
  category: string;
  year: string;
  imageSrc: string;
  videoSrc?: string;
  href: string;
}

const PLANE_W = 4.8;
const PLANE_H = 3;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

const REEL_VERTEX_SHADER = `
  uniform float uBend;
  uniform float uTime;
  uniform float uSpeedWave;
  uniform float uAspect;
  varying vec2 vUv;
  ${FILM_WAVES_GLSL}
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += uBend * (p.x * p.x * 0.085 + p.y * p.y * 0.04);
    p.z += sin(p.x * 1.6 + uTime * 3.0) * uSpeedWave * 0.25;
    vec4 viewPosition = modelViewMatrix * vec4(p, 1.0);
    vec4 flat_ = projectionMatrix * viewPosition;
    vec2 sp = flat_.xy / flat_.w * vec2(uAspect, 1.0);
    float facing = clamp(normalize(normalMatrix * vec3(0.0, 0.0, 1.0)).z, 0.0, 1.0);
    viewPosition.z += waveHeight(sp) * facing;
    vec4 clip = projectionMatrix * viewPosition;
    clip.xy += waveDrag(sp) * vec2(1.0 / uAspect, 1.0) * clip.w * facing;
    gl_Position = clip;
  }
`;

const REEL_FRAGMENT_SHADER = `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform vec2 uSize;
  uniform float uArrow;
  varying vec2 vUv;
  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  float seg(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
  }
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    float d = roundedBox(p, uSize * 0.5, 0.16);
    float edge = 1.0 - smoothstep(-0.01, 0.01, d);
    vec2 uv = vUv;
    vec4 color = texture2D(uMap, uv);
    if (uArrow > 0.001) {
      float frameAspect = uSize.x / uSize.y;
      vec2 aq = vUv * vec2(frameAspect, 1.0);
      float pop = smoothstep(0.0, 1.0, uArrow);
      float R = 0.07;
      vec2 b = aq - vec2(frameAspect - 1.75 * R, 1.0 - 1.75 * R);
      float r = R * mix(0.55, 1.0, pop);
      float cd = length(b) - r;
      float caa = max(fwidth(cd), 0.0005);
      float inside = (1.0 - smoothstep(-caa, caa, cd)) * pop;
      if (inside > 0.0) {
        float bo = 0.02;
        vec3 blur = (texture2D(uMap, uv + vec2(bo, bo)).rgb + texture2D(uMap, uv + vec2(-bo, bo)).rgb
          + texture2D(uMap, uv + vec2(bo, -bo)).rgb + texture2D(uMap, uv - vec2(bo)).rgb) * 0.25;
        vec3 glass = mix(blur, vec3(0.04), 0.45);
        glass += (1.0 - smoothstep(0.0, caa * 1.5, abs(cd + caa))) * 0.2;
        glass += (1.0 - smoothstep(0.0, caa * 4.0, -cd)) * clamp(dot(normalize(b + 1e-5), vec2(-0.7071, 0.7071)), 0.0, 1.0) * 0.18;
        vec2 a = b / (r / 11.0);
        float stroke = min(seg(a, vec2(-3.0, -3.0), vec2(3.0, 3.0)), min(seg(a, vec2(-3.0, 3.0), vec2(3.0, 3.0)), seg(a, vec2(3.0, 3.0), vec2(3.0, -3.0))));
        float sw = max(fwidth(stroke), 0.05);
        glass = mix(glass, vec3(0.98), 1.0 - smoothstep(0.42 - sw, 0.42 + sw, stroke));
        color.rgb = mix(color.rgb, glass, inside);
      }
    }
    gl_FragColor = vec4(color.rgb, edge * uOpacity);
    #include <colorspace_fragment>
  }
`;

export default function ProjectsCurvedReel({
  label,
  items,
  linkText = "View project",
}: {
  label: string;
  items: CurvedProjectItem[];
  linkText?: string;
}) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const progressRef = useRef(0);
  const activeRef = useRef(-1);
  const [nearView, setNearView] = useState(false);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearView(true);
          io.disconnect();
        }
      },
      { rootMargin: "120% 0px" }
    );
    io.observe(sec);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!nearView) return;
    const canvasHost = canvasHostRef.current;
    const section = sectionRef.current;
    if (!canvasHost || !section) return;

    const renderer = createWebGLRenderer({ antialias: true, alpha: true });
    if (!renderer) return;

    const budget = createFrameBudget();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    canvasHost.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.z = 10;

    const waveCtrl = new FilmWaveController();
    waveCtrl.setScale({
      speed: 1.5,
      wavelength: 0.42,
      height: 0.08,
      reach: 0.22,
      drag: 0.009,
      spacing: 0.05,
      fullSpeed: 4.5,
    });
    const waveUniforms = { uAspect: { value: 1 }, ...waveCtrl.uniforms };

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const planeGeo = new THREE.PlaneGeometry(PLANE_W, PLANE_H, 48, 30);

    const cards = items.map((item) => {
      const posterMap = loader.load(item.imageSrc);
      posterMap.colorSpace = THREE.SRGBColorSpace;
      posterMap.anisotropy = renderer.capabilities.getMaxAnisotropy();

      let video: HTMLVideoElement | null = null;
      let videoMap: THREE.VideoTexture | null = null;
      let onVideoReady: (() => void) | null = null;

      const material = new THREE.ShaderMaterial({
        vertexShader: REEL_VERTEX_SHADER,
        fragmentShader: REEL_FRAGMENT_SHADER,
        uniforms: {
          uMap: { value: posterMap },
          uBend: { value: 0.5 },
          uTime: { value: 0 },
          uSpeedWave: { value: 0 },
          uOpacity: { value: 1 },
          uSize: { value: new THREE.Vector2(PLANE_W, PLANE_H) },
          uArrow: { value: 0 },
          ...waveUniforms,
        },
        transparent: true,
        side: THREE.DoubleSide,
      });

      if (item.videoSrc && !reducedMotion) {
        video = document.createElement("video");
        video.src = item.videoSrc;
        video.poster = item.imageSrc;
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "auto";
        video.crossOrigin = "anonymous";
        const vt = new THREE.VideoTexture(video);
        vt.colorSpace = THREE.SRGBColorSpace;
        vt.anisotropy = renderer.capabilities.getMaxAnisotropy();
        videoMap = vt;
        onVideoReady = () => {
          if (video && video.readyState >= 2) {
            material.uniforms.uMap.value = vt;
          }
        };
        video.addEventListener("loadeddata", onVideoReady);
        video.addEventListener("canplay", onVideoReady);
      }

      const mesh = new THREE.Mesh(planeGeo, material);
      scene.add(mesh);
      return {
        mesh,
        material,
        posterMap,
        videoMap,
        onVideoReady,
        video,
        hover: 0,
        hoverTarget: 0,
        href: item.href,
      };
    });

    let isMobile = window.innerWidth < 768;
    const getPoses = () =>
      isMobile
        ? [
            { x: -2.4, y: 5.2, z: -3, rx: 0.3, ry: 0.4, rz: 0.3, s: 0.45 },
            { x: 0, y: 1.3, z: 0, rx: 0, ry: 0, rz: 0, s: 0.62 },
            { x: 2.2, y: -4.6, z: -3, rx: -0.3, ry: 0.4, rz: -0.25, s: 0.45 },
          ]
        : [
            { x: -6.6, y: 4.8, z: -3.2, rx: 0.35, ry: 0.75, rz: 0.38, s: 0.62 },
            { x: -1.45, y: 0, z: 0, rx: 0, ry: 0.32, rz: 0, s: 0.9 },
            { x: -6.2, y: -4.7, z: -3.4, rx: -0.35, ry: 0.75, rz: -0.32, s: 0.62 },
          ];
    let poses = getPoses();

    const lerpPose = (
      a: (typeof poses)[number],
      b: (typeof poses)[number],
      t: number
    ) => ({
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
      rx: a.rx + (b.rx - a.rx) * t,
      ry: a.ry + (b.ry - a.ry) * t,
      rz: a.rz + (b.rz - a.rz) * t,
      s: a.s + (b.s - a.s) * t,
    });

    const evalPose = (delta: number) => {
      if (delta <= -1) {
        const p0 = poses[0];
        return {
          ...p0,
          x: p0.x + (delta + 1) * 2.5,
          y: p0.y - (delta + 1) * 2.5,
          z: p0.z + (delta + 1) * 2,
        };
      }
      if (delta >= 1) {
        const p2 = poses[2];
        return {
          ...p2,
          x: p2.x - (delta - 1) * 2.5,
          y: p2.y - (delta - 1) * 2.5,
          z: p2.z - (delta - 1) * 2,
        };
      }
      return delta < 0
        ? lerpPose(poses[1], poses[0], smooth(-delta))
        : lerpPose(poses[1], poses[2], smooth(delta));
    };

    const resize = () => {
      const w = canvasHost.clientWidth;
      const h = canvasHost.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75) * budget.scale());
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      waveUniforms.uAspect.value = w / h;
      camera.updateProjectionMatrix();
      isMobile = w < 768;
      poses = getPoses();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvasHost);

    let inViewport = false;
    const io = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      if (!inViewport) cards.forEach(({ video }) => video?.pause());
    });
    io.observe(section);

    const onVisibility = () => {
      if (document.hidden) cards.forEach(({ video }) => video?.pause());
    };
    document.addEventListener("visibilitychange", onVisibility);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2(9, 9);
    let currentHovered = -1;
    const onMove = (e: PointerEvent) => {
      const rect = canvasHost.getBoundingClientRect();
      ndc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
    };
    const onLeave = () => ndc.set(9, 9);
    const onClick = () => {
      if (currentHovered >= 0 && cards[currentHovered]) {
        const href = cards[currentHovered].href;
        if (href && href !== "#") router.push(href);
      }
    };

    canvasHost.addEventListener("pointermove", onMove);
    canvasHost.addEventListener("pointerleave", onLeave);
    canvasHost.addEventListener("click", onClick);

    let lastActive = -1;
    let lost = false;
    let prevDrawMs = -1;
    const domEl = renderer.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
    };
    const onRestored = () => {
      lost = false;
      prevDrawMs = -1;
    };
    domEl.addEventListener("webglcontextlost", onLost);
    domEl.addEventListener("webglcontextrestored", onRestored);

    let rafId = 0;
    let lastMs = performance.now();
    let smoothIndex = 0;
    let prevSmooth = 0;

    const tick = (nowMs: number) => {
      rafId = requestAnimationFrame(tick);
      const dtMs = Math.min(50, nowMs - lastMs);
      const dt = dtMs / 1000;
      lastMs = nowMs;

      if (!inViewport || document.hidden) {
        prevDrawMs = -1;
        return;
      }
      if (prevDrawMs > 0 && budget.measure(nowMs - prevDrawMs)) resize();
      prevDrawMs = nowMs;

      const rect = section.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      const floatIdx = (span > 0 ? clamp01(-rect.top / span) : 0) * (items.length - 1);
      const baseIdx = Math.min(items.length - 2, Math.floor(floatIdx));
      const targetIdx = baseIdx + smooth(clamp01((floatIdx - baseIdx - 0.25) / 0.5));

      smoothIndex += (targetIdx - smoothIndex) * (1 - Math.exp(-dt * 7));
      const scrollSpeed = Math.abs(smoothIndex - prevSmooth) / Math.max(dt, 0.001);
      progressRef.current = items.length > 1 ? smoothIndex / (items.length - 1) : 0;
      prevSmooth = smoothIndex;

      const focalIdx = Math.round(smoothIndex);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObject(cards[focalIdx].mesh, false)[0];
      waveCtrl.update(nowMs, ndc.x * waveUniforms.uAspect.value, ndc.y, Boolean(hit));
      currentHovered = hit ? focalIdx : -1;

      const cursor = hit ? "pointer" : "";
      if (canvasHost.style.cursor !== cursor) canvasHost.style.cursor = cursor;

      cards.forEach((c, idx) => {
        const delta = idx - smoothIndex;
        const pose = evalPose(delta);
        c.mesh.position.set(pose.x, pose.y, pose.z);
        c.mesh.rotation.set(pose.rx, pose.ry, pose.rz);
        c.mesh.scale.setScalar(pose.s);
        c.mesh.visible = Math.abs(delta) < 2.2;

        c.material.uniforms.uOpacity.value = 1 - clamp01(Math.abs(delta) - 1.2);
        c.material.uniforms.uBend.value =
          0.45 + (reducedMotion ? 0 : Math.min(scrollSpeed, 2) * 0.08);
        c.material.uniforms.uSpeedWave.value = reducedMotion
          ? 0
          : Math.min(scrollSpeed, 2) * 0.08;
        c.material.uniforms.uTime.value = nowMs / 1000;
        c.mesh.renderOrder = 100 - Math.round(Math.abs(delta) * 10);

        if (c.video) {
          const near = Math.abs(delta) < 1.4;
          if (near && c.video.paused) c.video.play().catch(() => {});
          else if (!near && !c.video.paused) c.video.pause();
        }

        c.hoverTarget = hit && idx === focalIdx ? 1 : 0;
        const k = 1 - (1 - (c.hoverTarget ? 0.09 : 0.07)) ** (dtMs * 0.2);
        c.hover += (c.hoverTarget - c.hover) * k;
        c.material.uniforms.uArrow.value = c.hover;
      });

      const snapped = Math.min(items.length - 1, Math.max(0, Math.round(targetIdx)));
      if (Math.abs(smoothIndex - snapped) < 0.3 && snapped !== lastActive) {
        lastActive = snapped;
        activeRef.current = snapped;
        setActiveIdx(snapped);
      }

      if (!lost) renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      canvasHost.removeEventListener("pointermove", onMove);
      canvasHost.removeEventListener("pointerleave", onLeave);
      canvasHost.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
      domEl.removeEventListener("webglcontextlost", onLost);
      domEl.removeEventListener("webglcontextrestored", onRestored);
      ro.disconnect();
      io.disconnect();
      cards.forEach(({ material, posterMap, videoMap, onVideoReady, video }) => {
        material.dispose();
        posterMap.dispose();
        videoMap?.dispose();
        if (video) {
          if (onVideoReady) {
            video.removeEventListener("loadeddata", onVideoReady);
            video.removeEventListener("canplay", onVideoReady);
          }
          video.pause();
          video.removeAttribute("src");
          video.load();
        }
      });
      planeGeo.dispose();
      disposeWebGLRenderer(renderer);
      domEl.remove();
    };
  }, [nearView, items, router]);

  const activeItem = items[activeIdx];
  const rulerLabels = useMemo(() => items.map((item) => item.name), [items]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-black text-white"
      style={{ height: `${items.length * 100}svh` }}
      aria-label={label}
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        <div ref={canvasHostRef} className="absolute inset-0" />

        <p className="pointer-events-none absolute left-6 top-20 text-xs uppercase tracking-[0.25em] text-white/50 md:left-10 md:top-24">
          {label}
        </p>

        <ScrollRuler
          sectionRef={sectionRef}
          labels={rulerLabels}
          progressRef={progressRef}
          activeRef={activeRef}
          className="scroll-ruler--inline"
        />

        <div className="absolute inset-x-6 bottom-16 flex flex-col items-start gap-4 md:inset-x-auto md:bottom-auto md:left-[58%] md:top-1/2 md:-translate-y-1/2">
          <p className="font-mono text-xs tracking-[0.2em] text-white/50">
            {String(activeIdx + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </p>

          <div key={activeIdx} className="works-title-enter relative">
            <MarkerText
              as="h2"
              trigger="immediate"
              duration={0.45}
              ease="power2.inOut"
              className="works-serif works-platinum min-h-[1em] text-[clamp(3rem,6.5vw,6.5rem)] leading-[0.9] tracking-tight"
            >
              {activeItem.name}
            </MarkerText>
          </div>

          <div className="flex flex-wrap gap-2">
            <p className="rounded-full border border-white/20 px-3 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.15em] text-white/75">
              {activeItem.category}
            </p>
            <p className="rounded-full border border-white/20 px-3 py-1 font-mono text-[0.6875rem] uppercase tracking-[0.15em] text-white/75">
              {activeItem.year}
            </p>
          </div>

          <Link
            href={activeItem.href}
            className="mt-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition-transform duration-300 hover:scale-[1.04]"
          >
            {linkText}
          </Link>
        </div>
      </div>
    </section>
  );
}

