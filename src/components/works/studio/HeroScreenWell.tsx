"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import MarkerText from "./MarkerText";
import {
  BEAD_FRAGMENT_SHADER,
  BEAD_VERTEX_SHADER,
  createFrameBudget,
  createWebGLRenderer,
  disposeWebGLRenderer,
  FILM_WAVES_GLSL,
  FilmWaveController,
  FluidField,
  ParticleCloud,
} from "./webglUtils";

const RING_RADIUS = 5;
const ARC_FILL = 0.78;
const ROW_GAP = 0.42;
const MAX_WAIT_MS = 2200;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const remap = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const smooth = (v: number) => v * v * (3 - 2 * v);
const easeInOutCubic = (v: number) =>
  v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2;
const hashFloat = (seed: number) => {
  const x = Math.sin(seed * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

function createFloorRingTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const bgGrad = ctx.createRadialGradient(512, 512, 0, 512, 512, 512);
  bgGrad.addColorStop(0, "#121212");
  bgGrad.addColorStop(1, "#050505");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  const glowGrad = ctx.createRadialGradient(512, 512, 0, 512, 512, 512 * 0.72);
  glowGrad.addColorStop(0, "rgba(236,234,228,0.2)");
  glowGrad.addColorStop(0.55, "rgba(200,200,198,0.07)");
  glowGrad.addColorStop(1, "rgba(200,200,198,0)");
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, size, size);

  [0.22, 0.34, 0.5, 0.68, 0.86].forEach((ratio, idx) => {
    const focal = idx === 2;
    const stroke = ctx.createLinearGradient(
      512 - 512 * ratio,
      512 - 512 * ratio,
      512 + 512 * ratio,
      512 + 512 * ratio
    );
    stroke.addColorStop(0, focal ? "rgba(255,255,255,0.85)" : "rgba(220,220,218,0.16)");
    stroke.addColorStop(0.45, focal ? "rgba(150,150,152,0.6)" : "rgba(160,160,160,0.08)");
    stroke.addColorStop(0.7, focal ? "rgba(246,240,228,0.9)" : "rgba(220,220,218,0.16)");
    stroke.addColorStop(1, focal ? "rgba(130,130,132,0.55)" : "rgba(150,150,150,0.08)");

    ctx.beginPath();
    ctx.arc(512, 512, 512 * ratio, 0, Math.PI * 2);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = focal ? 4 : 1.5;
    ctx.shadowColor = "rgba(245,240,230,0.55)";
    ctx.shadowBlur = focal ? 22 : 0;
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEmblemBeadGeometry(count: number, scaleWorld: number): THREE.BufferGeometry {
  // Exact angular Cornerstone "C" silhouette matching the faceted reference mark
  const poly: [number, number][] = [
    [0.0, 0.0],
    [1.0, 0.0],
    [1.0, 0.28],
    [0.76, 0.485],
    [0.615, 0.485],
    [0.615, 0.275],
    [0.355, 0.275],
    [0.355, 0.74],
    [0.625, 0.74],
    [0.835, 0.565],
    [1.0, 0.565],
    [1.0, 1.0],
    [0.0, 1.0],
  ];

  const drawMark = (ctx: CanvasRenderingContext2D) => {
    const pad = 94;
    const span = 512 - pad * 2;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    poly.forEach(([nx, ny], idx) => {
      const px = pad + nx * span;
      const py = pad + ny * span;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
  };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  drawMark(ctx);
  const crisp = ctx.getImageData(0, 0, 512, 512).data;
  ctx.filter = "blur(18px)";
  drawMark(ctx);
  ctx.filter = "none";
  const blurred = ctx.getImageData(0, 0, 512, 512).data;

  const pixels: number[] = [];
  for (let i = 0; i < 512 * 512; i++) {
    if (crisp[i * 4] > 128) pixels.push(i);
  }

  const home = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const rand = new Float32Array(count);
  const pxScale = scaleWorld / 512;

  for (let i = 0; i < count; i++) {
    const idx = pixels[Math.floor(Math.random() * pixels.length)];
    const px = (idx % 512) + Math.random() - 0.5;
    const py = Math.floor(idx / 512) + Math.random() - 0.5;
    const depthWeight = blurred[idx * 4] / 255;

    home[i * 3] = (px - 256) * pxScale;
    home[i * 3 + 1] = (256 - py) * pxScale;
    home[i * 3 + 2] = (Math.random() * 2 - 1) * Math.sqrt(depthWeight) * scaleWorld * 0.09;

    const ang = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random()) * RING_RADIUS * 0.85;
    scatter[i * 3] = Math.cos(ang) * rad;
    scatter[i * 3 + 1] = Math.sin(ang) * rad;
    scatter[i * 3 + 2] = (Math.random() - 0.2) * 9;
    rand[i] = Math.random();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(home, 3));
  geo.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
  geo.setAttribute("aRandom", new THREE.BufferAttribute(rand, 1));
  geo.computeBoundingSphere();
  return geo;
}

function createRoundedCardMask(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 640, 400);
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(2, 2, 636, 396, 22);
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
}

function createCurvedScreenGeometry(w: number, h: number): THREE.PlaneGeometry {
  const geo = new THREE.PlaneGeometry(w, h, 32, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const theta = pos.getX(i) / RING_RADIUS;
    pos.setX(i, Math.sin(theta) * RING_RADIUS);
    pos.setZ(i, RING_RADIUS - Math.cos(theta) * RING_RADIUS);
  }
  geo.computeBoundingSphere();
  return geo;
}

function triggerMarker(root: HTMLElement | null, action: "play" | "reset") {
  root?.querySelectorAll("[data-marker-manual]").forEach((node) => {
    node.dispatchEvent(new Event(`marker:${action}`));
  });
}

export interface HeroChapter {
  index: string;
  title: string;
  description?: string;
  from: number;
  to: number;
  align: "left" | "right" | "center";
}

export interface HeroScreenWellProps {
  brand: string;
  screens: string[];
  intro: { title: string; description: string };
  chapters: HeroChapter[];
  length?: number;
  scrollHint?: string;
  interactionHint?: string;
}

export default function HeroScreenWell({
  brand,
  screens,
  intro,
  chapters,
  length = 7,
  scrollHint = "Scroll to dive",
  interactionHint = "Hover to scatter · Drag to spin",
}: HeroScreenWellProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const blackoutRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const loaderRef = useRef<HTMLDivElement | null>(null);
  const loaderFillRef = useRef<HTMLDivElement | null>(null);
  const [preloaderReady, setPreloaderReady] = useState(false);

  useEffect(() => {
    const check = () =>
      document.documentElement.hasAttribute("data-preloader-done") ||
      !document.querySelector('[data-preloader-pro-v2="active"]');
    if (check()) {
      setPreloaderReady(true);
      return;
    }
    const onDone = () => setPreloaderReady(true);
    window.addEventListener("vv:preloader-done", onDone, { once: true });
    return () => window.removeEventListener("vv:preloader-done", onDone);
  }, []);

  useEffect(() => {
    if (!preloaderReady) return;
    const canvasHost = canvasHostRef.current;
    const section = sectionRef.current;
    if (!canvasHost || !section) return;

    const isMobile = window.innerWidth < 768;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cols = isMobile ? 9 : 12;
    const rows = isMobile ? 12 : 15;
    const colAngle = (Math.PI * 2) / cols;
    const panelW = RING_RADIUS * colAngle * ARC_FILL;
    const panelH = panelW / 1.6;
    const rowStep = panelH * (1 + ROW_GAP);
    const floorY = -rows * rowStep - 0.6;

    const renderer = createWebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });

    if (!renderer) {
      if (introRef.current) {
        introRef.current.style.opacity = "1";
        introRef.current.style.visibility = "visible";
      }
      triggerMarker(introRef.current, "play");
      if (loaderRef.current) loaderRef.current.style.visibility = "hidden";
      return;
    }

    const budget = createFrameBudget();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 1);
    canvasHost.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x000000, 3, 26);

    const camera = new THREE.PerspectiveCamera(62, 1, 0.05, 80);

    const wellWall = new THREE.Mesh(
      new THREE.CylinderGeometry(
        RING_RADIUS + 0.05,
        RING_RADIUS + 0.05,
        -floorY + 4,
        48,
        1,
        true
      ),
      new THREE.MeshBasicMaterial({
        color: 0x000000,
        side: THREE.BackSide,
        depthTest: false,
      })
    );
    wellWall.position.y = floorY / 2;
    wellWall.renderOrder = 0;
    scene.add(wellWall);

    const floorTex = createFloorRingTexture();
    const floorMesh = new THREE.Mesh(
      new THREE.CircleGeometry(RING_RADIUS + 0.05, 64),
      new THREE.MeshBasicMaterial({ map: floorTex, fog: false, depthTest: false })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = floorY;
    floorMesh.renderOrder = 1;
    scene.add(floorMesh);

    const emblemY = floorY + 1.6;
    const emblemGeo = createEmblemBeadGeometry(
      isMobile ? 10000 : 18000,
      RING_RADIUS * 0.95
    );
    const homeCoords = (emblemGeo.attributes.position.array as Float32Array).slice();
    const cloud = new ParticleCloud(
      homeCoords,
      emblemGeo.attributes.aScatter.array as Float32Array,
      emblemGeo.attributes.aRandom.array as Float32Array
    );
    const fluid = new FluidField();

    const depthAttr = new Float32Array(cloud.count);
    for (let i = 0; i < cloud.count; i++) depthAttr[i] = homeCoords[i * 3 + 2];
    emblemGeo.setAttribute("aDepth", new THREE.BufferAttribute(depthAttr, 1));

    const beadPosAttr = new THREE.BufferAttribute(cloud.pos, 3);
    beadPosAttr.setUsage(THREE.DynamicDrawUsage);
    emblemGeo.setAttribute("position", beadPosAttr);

    const beadMat = new THREE.ShaderMaterial({
      vertexShader: BEAD_VERTEX_SHADER,
      fragmentShader: BEAD_FRAGMENT_SHADER,
      uniforms: {
        uSize: { value: 0.055 },
        uScale: { value: 1 },
        uForm: { value: 0 },
        uDepthTone: { value: 0.6 },
        uTime: { value: 0 },
        uDrift: { value: 0.02 },
        uAlpha: { value: 0 },
      },
      transparent: true,
    });

    const beadPoints = new THREE.Points(emblemGeo, beadMat);
    beadPoints.frustumCulled = false;
    beadPoints.renderOrder = 5;

    const dragGroup = new THREE.Group();
    dragGroup.add(beadPoints);
    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.x = -Math.PI / 2;
    tiltGroup.add(dragGroup);
    const emblemRoot = new THREE.Group();
    emblemRoot.position.y = emblemY;
    emblemRoot.add(tiltGroup);
    scene.add(emblemRoot);

    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin("anonymous");
    const videos: HTMLVideoElement[] = [];

    const textures: THREE.Texture[] = screens.map((src) => {
      let tex: THREE.Texture;
      if (/\.(mp4|webm|mov)(\?|$)/i.test(src)) {
        const v = document.createElement("video");
        v.src = src;
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = "metadata";
        v.crossOrigin = "anonymous";
        v.currentTime = Math.random() * 4;
        videos.push(v);
        tex = new THREE.VideoTexture(v);
      } else {
        tex = texLoader.load(src);
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return tex;
    });

    const videoMatMap = new Map<THREE.Texture, THREE.MeshBasicMaterial>();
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

    const attachWaveShader = (mat: THREE.MeshBasicMaterial) => {
      mat.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, waveUniforms);
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", `#include <common>\nuniform float uAspect;\n${FILM_WAVES_GLSL}`)
          .replace(
            "#include <project_vertex>",
            `vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
             vec4 flat_ = projectionMatrix * mvPosition;
             vec2 sp = flat_.xy / flat_.w * vec2(uAspect, 1.0);
             mvPosition.z += waveHeight(sp);
             vec4 clip = projectionMatrix * mvPosition;
             clip.xy += waveDrag(sp) * vec2(1.0 / uAspect, 1.0) * clip.w;
             gl_Position = clip;`
          );
      };
    };

    const panelGeo = createCurvedScreenGeometry(panelW, panelH);
    const alphaMask = createRoundedCardMask();
    const materials: THREE.MeshBasicMaterial[] = [];
    const ringGroups: THREE.Group[] = [];
    const layoutGrid: number[][] = [];

    let seed = 7;
    const nextRand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let r = 0; r < rows; r++) {
      const rowAssign: number[] = [];
      for (let c = 0; c < cols; c++) {
        const used = new Set<number>();
        if (c > 0) used.add(rowAssign[c - 1]);
        if (c === cols - 1) used.add(rowAssign[0]);
        const prevRow = layoutGrid[r - 1];
        if (prevRow) {
          (r % 2 === 1 ? [c, c + 1] : [c - 1, c]).forEach((idx) =>
            used.add(prevRow[(idx + cols) % cols])
          );
        }
        const avail = textures.map((_, idx) => idx).filter((idx) => !used.has(idx));
        const pool = avail.length ? avail : textures.map((_, idx) => idx);
        rowAssign.push(pool[Math.floor(nextRand() * pool.length)]);
      }
      layoutGrid.push(rowAssign);
    }

    for (let r = 0; r < rows; r++) {
      const ring = new THREE.Group();
      ring.position.y = -r * rowStep - panelH / 2;
      for (let c = 0; c < cols; c++) {
        const srcTex = textures[layoutGrid[r][c]];
        const isVideo = srcTex instanceof THREE.VideoTexture;
        let mat = isVideo ? videoMatMap.get(srcTex) : undefined;
        if (!mat) {
          const mapTex = isVideo ? srcTex : srcTex.clone();
          if (!isVideo) {
            mapTex.repeat.set(1, 0.72);
            mapTex.offset.set(0, 0.28 * hashFloat(r * 31 + c));
          }
          mat = new THREE.MeshBasicMaterial({
            map: mapTex,
            alphaMap: alphaMask,
            color: 0xe6e6e6,
            transparent: true,
            depthTest: false,
            depthWrite: false,
          });
          attachWaveShader(mat);
          materials.push(mat);
          if (isVideo) videoMatMap.set(srcTex, mat);
        }

        const mesh = new THREE.Mesh(panelGeo, mat);
        const angle = colAngle * c + (r % 2) * (colAngle / 2);
        mesh.position.set(Math.cos(angle) * RING_RADIUS, 0, Math.sin(angle) * RING_RADIUS);
        mesh.lookAt(0, 0, 0);
        mesh.renderOrder = 10;
        mesh.userData.phase = r * 1.7 + angle * 3;
        mesh.userData.still = !isVideo;
        ring.add(mesh);
      }
      scene.add(ring);
      ringGroups.push(ring);
    }

    const rowSpeeds = Array.from(
      { length: rows },
      (_, r) => (r % 2 === 0 ? 1 : -1) * (0.6 + (r / rows) * 0.8)
    );

    let lastScrollY = window.scrollY;
    let scrollVel = 0;
    let progressSmooth = 0;
    const look = { x: 0, y: 0, tx: 0, ty: 0 };

    const onWindowMove = (e: PointerEvent) => {
      look.tx = (e.clientX / window.innerWidth) * 2 - 1;
      look.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onWindowMove, { passive: true });

    const drag = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      dragging: false,
      lastX: 0,
      lastY: 0,
    };
    const hoverState = { ndc: new THREE.Vector2(9, 9), inside: false };
    const hitVec = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    const hitPlane = new THREE.Plane();
    const lookDir = new THREE.Vector3();
    const floorCenter = new THREE.Vector3();
    const domEl = renderer.domElement;

    const onCanvasMove = (e: PointerEvent) => {
      const rect = domEl.getBoundingClientRect();
      hoverState.ndc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      if (drag.dragging) {
        drag.vx = (e.clientX - drag.lastX) * 0.008;
        drag.vy = (e.clientY - drag.lastY) * 0.008;
        drag.x += drag.vx;
        drag.y += drag.vy;
        drag.lastX = e.clientX;
        drag.lastY = e.clientY;
      }
    };

    const onCanvasDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !hoverState.inside) return;
      drag.dragging = true;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      domEl.setPointerCapture(e.pointerId);
    };

    const onCanvasUp = (e: PointerEvent) => {
      drag.dragging = false;
      if (domEl.hasPointerCapture(e.pointerId)) {
        domEl.releasePointerCapture(e.pointerId);
      }
    };

    const onCanvasLeave = () => hoverState.ndc.set(9, 9);

    domEl.addEventListener("pointermove", onCanvasMove);
    domEl.addEventListener("pointerdown", onCanvasDown);
    domEl.addEventListener("pointerup", onCanvasUp);
    domEl.addEventListener("pointerleave", onCanvasLeave);

    const resize = () => {
      const w = canvasHost.clientWidth;
      const h = canvasHost.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5) * budget.scale());
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      waveUniforms.uAspect.value = w / h;
      camera.updateProjectionMatrix();
      beadMat.uniforms.uScale.value =
        (h * renderer.getPixelRatio()) /
        (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvasHost);

    const getScrollProgress = () => {
      const rect = section.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      return span > 0 ? clamp01(-rect.top / span) : 0;
    };

    const styleCache = new WeakMap<HTMLElement, string>();
    const applyLayer = (el: HTMLElement | null, opacity: number, yPx = 0) => {
      if (!el) return;
      const sig = `${opacity.toFixed(3)}|${yPx.toFixed(1)}`;
      if (styleCache.get(el) === sig) return;
      styleCache.set(el, sig);
      el.style.opacity = String(opacity);
      el.style.transform = `translate3d(0, ${yPx}px, 0)`;
      el.style.visibility = opacity <= 0.001 ? "hidden" : "visible";
    };

    let rafId = 0;
    let lastFrameMs = performance.now();
    const startMs = performance.now();
    let readyAt = Infinity;
    let loaderSmooth = 0;
    let loaderSig = "";
    let introStarted = false;
    const chapterActive = chapters.map(() => false);
    let inViewport = true;

    const syncVideos = () => {
      videos.forEach((v) => {
        if (inViewport && !document.hidden) {
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      });
    };

    const io = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      syncVideos();
    });
    io.observe(section);
    document.addEventListener("visibilitychange", syncVideos);

    let ctxLost = false;
    let prevDrawMs = -1;
    const onLost = (e: Event) => {
      e.preventDefault();
      ctxLost = true;
    };
    const onRestored = () => {
      ctxLost = false;
      prevDrawMs = -1;
    };
    domEl.addEventListener("webglcontextlost", onLost);
    domEl.addEventListener("webglcontextrestored", onRestored);

    const frame = (nowMs: number) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
      lastFrameMs = nowMs;

      if (!inViewport || document.hidden) {
        prevDrawMs = -1;
        return;
      }

      if (prevDrawMs > 0 && budget.measure(nowMs - prevDrawMs)) resize();
      prevDrawMs = nowMs;

      const rawProg = getScrollProgress();
      progressSmooth +=
        (rawProg - progressSmooth) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 9));
      const p = progressSmooth;

      const sy = window.scrollY;
      const dy = (sy - lastScrollY) / Math.max(dt, 0.001) / window.innerHeight;
      lastScrollY = sy;
      scrollVel += (dy - scrollVel) * (1 - Math.exp(-dt * 6));
      const spinMult = 0.04 + scrollVel * 0.55;

      const readyRatio = videos.length
        ? videos.filter((v) => v.readyState >= 2).length / videos.length
        : 1;
      if (readyAt === Infinity && (nowMs - startMs > MAX_WAIT_MS || readyRatio === 1)) {
        readyAt = nowMs + 100;
      }

      const elapsed = nowMs - readyAt;
      const loaderTarget =
        readyAt === Infinity
          ? Math.min(1, Math.max(readyRatio, (nowMs - startMs) / MAX_WAIT_MS))
          : 1;
      loaderSmooth +=
        (loaderTarget - loaderSmooth) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 14));

      const loaderFade = reducedMotion
        ? readyAt === Infinity
          ? 0
          : 1
        : smooth(clamp01((elapsed + 100) / 700));
      const sig = `${loaderSmooth.toFixed(3)}|${loaderFade.toFixed(3)}`;
      if (sig !== loaderSig && loaderRef.current && loaderFillRef.current) {
        loaderSig = sig;
        loaderFillRef.current.style.transform = `scaleX(${loaderSmooth.toFixed(3)})`;
        loaderRef.current.style.opacity = String(1 - loaderFade);
        loaderRef.current.style.transform = reducedMotion
          ? ""
          : `scale(${(1 + loaderFade * 0.06).toFixed(4)})`;
        loaderRef.current.style.visibility =
          loaderFade >= 0.999 ? "hidden" : "visible";
      }

      for (let r = 0; r < rows; r++) {
        const ring = ringGroups[r];
        ring.userData.spin = (ring.userData.spin ?? 0) + dt * spinMult * rowSpeeds[r];
        const introR = reducedMotion ? 1 : clamp01((elapsed - r * 60) / 2800);
        const easedR = easeInOutCubic(introR);
        ring.rotation.y = ring.userData.spin + (1 - easedR) * 0.85 * Math.sign(rowSpeeds[r]);
        ring.scale.setScalar(1 + (1 - easedR) * 0.3);
      }

      look.x += (look.tx - look.x) * (1 - Math.exp(-dt * 3));
      look.y += (look.ty - look.y) * (1 - Math.exp(-dt * 3));

      const diveFrac = remap(p, 0.02, 0.82);
      const diveCurve = diveFrac * 0.7 + easeInOutCubic(diveFrac) * 0.3;
      const tailFrac = remap(p, 0.82, 1) ** 2;
      const camY = THREE.MathUtils.lerp(3.2, floorY + 8.5, diveCurve) - tailFrac * 5.6;

      camera.position.set(look.x * 0.35, camY, look.y * 0.35);
      const twist = diveCurve * 0.9 + tailFrac * 0.6 + scrollVel * 0.08;
      camera.up.set(Math.sin(twist), 0, -Math.cos(twist));
      camera.lookAt(look.x * 0.9, camY - 10, look.y * 0.9);

      for (const ring of ringGroups) {
        for (const child of ring.children) {
          const mesh = child as THREE.Mesh;
          if (mesh.userData.still) {
            const mat = mesh.material as THREE.MeshBasicMaterial;
            if (mat.map) {
              mat.map.offset.y = 0.28 * (0.5 + 0.5 * Math.sin(mesh.userData.phase + p * 14));
            }
          }
        }
      }

      const form = easeInOutCubic(remap(p, 0.42, 0.74));
      beadMat.uniforms.uForm.value = form;
      emblemRoot.rotation.y = -twist;

      if (!drag.dragging) {
        drag.x += drag.vx;
        drag.y += drag.vy;
        drag.vx *= 0.94;
        drag.vy *= 0.94;
        drag.x +=
          (Math.sin(nowMs / 2600) * 0.25 - drag.x) * (1 - Math.exp(-dt * 1.2));
        drag.y += -drag.y * (1 - Math.exp(-dt * 1.2));
      }
      dragGroup.rotation.set(drag.y, drag.x, 0);

      camera.updateMatrixWorld();
      emblemRoot.updateMatrixWorld(true);
      raycaster.setFromCamera(hoverState.ndc, camera);
      camera.getWorldDirection(lookDir);
      floorCenter.set(0, emblemY, 0);
      hitPlane.setFromNormalAndCoplanarPoint(lookDir.clone().negate(), floorCenter);
      const intersect = raycaster.ray.intersectPlane(hitPlane, hitVec);
      hoverState.inside =
        Boolean(intersect) &&
        intersect!.distanceTo(floorCenter) < RING_RADIUS * 0.55 &&
        form > 0.6;

      const overFluid =
        Math.abs(hoverState.ndc.x) <= 1 &&
        Math.abs(hoverState.ndc.y) <= 1 &&
        form > 0.6 &&
        !drag.dragging;

      fluid.update(
        dt,
        overFluid
          ? { u: (hoverState.ndc.x + 1) / 2, v: (hoverState.ndc.y + 1) / 2 }
          : null,
        camera.aspect
      );

      const viewSpanY =
        2 *
        camera.position.distanceTo(floorCenter) *
        Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

      beadMat.uniforms.uTime.value = nowMs / 1000;
      beadMat.uniforms.uAlpha.value = smooth(remap(p, 0.2, 0.36));
      beadPoints.visible = beadMat.uniforms.uAlpha.value > 0.001;
      if (
        beadPoints.visible &&
        cloud.step(
          dt,
          nowMs,
          fluid,
          beadPoints,
          camera,
          { x: viewSpanY * camera.aspect, y: viewSpanY },
          form
        )
      ) {
        beadPosAttr.needsUpdate = true;
      }

      const overWalls =
        Math.abs(hoverState.ndc.x) <= 1 &&
        Math.abs(hoverState.ndc.y) <= 1 &&
        !hoverState.inside &&
        !drag.dragging;
      waveCtrl.update(
        nowMs,
        hoverState.ndc.x * waveUniforms.uAspect.value,
        hoverState.ndc.y,
        overWalls
      );

      const cursor = drag.dragging ? "grabbing" : hoverState.inside ? "grab" : "";
      if (domEl.style.cursor !== cursor) domEl.style.cursor = cursor;

      if (!ctxLost) renderer.render(scene, camera);

      const canvasFade = reducedMotion ? "1" : smooth(clamp01(elapsed / 1400)).toFixed(3);
      if (canvasHost.style.opacity !== canvasFade) canvasHost.style.opacity = canvasFade;

      const introOp = reducedMotion ? 1 : smooth(clamp01((elapsed - 1400) / 1000));
      if (!introStarted && introOp > 0.02) {
        introStarted = true;
        triggerMarker(introRef.current, "play");
      }

      applyLayer(
        introRef.current,
        Math.min(introOp, 1 - remap(p, 0.03, 0.1)),
        (1 - introOp) * 16 - remap(p, 0, 0.1) * 40
      );

      chapters.forEach((ch, idx) => {
        const enter = remap(p, ch.from, ch.from + 0.04);
        const exit = 1 - remap(p, ch.to - 0.04, ch.to);
        const op = Math.min(enter, exit);
        applyLayer(chapterRefs.current[idx] ?? null, op, (1 - enter) * 24 - (1 - exit) * 24);
        const active = op > 0.01;
        if (active !== chapterActive[idx]) {
          chapterActive[idx] = active;
          triggerMarker(chapterRefs.current[idx] ?? null, active ? "play" : "reset");
        }
      });

      const hintOp = Math.min(remap(p, 0.66, 0.72), 1 - remap(p, 0.84, 0.88));
      applyLayer(hintRef.current, hintOp);

      const blackout = remap(p, 0.86, 0.99).toFixed(3);
      if (blackoutRef.current && blackoutRef.current.style.opacity !== blackout) {
        blackoutRef.current.style.opacity = blackout;
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onWindowMove);
      domEl.removeEventListener("pointermove", onCanvasMove);
      domEl.removeEventListener("pointerdown", onCanvasDown);
      domEl.removeEventListener("pointerup", onCanvasUp);
      domEl.removeEventListener("pointerleave", onCanvasLeave);
      domEl.removeEventListener("webglcontextlost", onLost);
      domEl.removeEventListener("webglcontextrestored", onRestored);
      emblemGeo.dispose();
      beadMat.dispose();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", syncVideos);
      materials.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      textures.forEach((t) => t.dispose());
      videos.forEach((v) => {
        v.pause();
        v.removeAttribute("src");
        v.load();
      });
      panelGeo.dispose();
      floorTex.dispose();
      alphaMask.dispose();
      floorMesh.geometry.dispose();
      (floorMesh.material as THREE.Material).dispose();
      wellWall.geometry.dispose();
      (wellWall.material as THREE.Material).dispose();
      disposeWebGLRenderer(renderer);
      domEl.remove();
    };
  }, [preloaderReady, screens, chapters]);

  return (
    <section
      ref={sectionRef}
      className="relative bg-black"
      style={{ height: `${length * 100}svh` }}
      aria-label={intro.title}
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        <div ref={canvasHostRef} className="absolute inset-0" />

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(2,2,6,0.75)_100%)]" />

        {/* Loader veil */}
        <div
          ref={loaderRef}
          role="status"
          aria-label={brand}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 px-6 text-center"
        >
          <p className="works-serif works-platinum text-[clamp(1.75rem,3vw,2.5rem)] leading-none tracking-tight">
            {brand}
          </p>
          <div className="h-px w-[min(12rem,50vw)] overflow-hidden bg-white/15">
            <div ref={loaderFillRef} className="h-full origin-left scale-x-0 bg-white/80" />
          </div>
        </div>

        {/* Hero Heading & Scroll Hint */}
        <div
          ref={introRef}
          className="pointer-events-none invisible absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-center text-white opacity-0"
        >
          <MarkerText
            as="h1"
            trigger="manual"
            className="works-serif works-platinum text-[clamp(3.75rem,17vw,9rem)] leading-[0.9] tracking-tight md:text-[clamp(3rem,9vw,9rem)] [filter:drop-shadow(0_10px_40px_rgba(0,0,0,0.65))]"
          >
            {intro.title}
          </MarkerText>
          <p className="max-w-md text-base text-white/70 md:text-lg">
            {intro.description}
          </p>
          <p className="absolute inset-x-0 bottom-10 text-xs uppercase tracking-[0.25em] text-white/50 md:static md:mt-6">
            {scrollHint}
          </p>
        </div>

        {/* Scroll-driven story chapters */}
        {chapters.map((ch, idx) => (
          <div
            key={ch.index}
            ref={(el) => {
              chapterRefs.current[idx] = el;
            }}
            className={`pointer-events-none invisible absolute flex max-w-sm flex-col gap-3 text-white opacity-0 ${
              ch.align === "left"
                ? "bottom-10 left-6 md:bottom-14 md:left-10"
                : ch.align === "right"
                  ? "right-6 top-24 md:right-10 md:top-28"
                  : "inset-0 m-auto h-fit items-center text-center"
            }`}
          >
            <p className="text-xs uppercase tracking-[0.2em] text-white/50">{ch.index}</p>
            <MarkerText
              as="h2"
              trigger="manual"
              className="works-serif works-platinum text-[clamp(2rem,3.6vw,3.25rem)] leading-[0.95] tracking-tight [filter:drop-shadow(0_6px_28px_rgba(0,0,0,0.7))]"
            >
              {ch.title}
            </MarkerText>
            {ch.description ? (
              <p className="text-sm text-white/70 md:text-base">{ch.description}</p>
            ) : null}
          </div>
        ))}

        {/* Bottom-of-well interaction bracket HUD */}
        <div
          ref={hintRef}
          className="pointer-events-none invisible absolute inset-x-0 bottom-10 flex justify-center opacity-0 md:bottom-14"
        >
          <p className="relative px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] text-white/80">
            <span className="absolute left-0 top-0 size-3 border-l border-t border-white/70" />
            <span className="absolute right-0 top-0 size-3 border-r border-t border-white/70" />
            <span className="absolute bottom-0 left-0 size-3 border-b border-l border-white/70" />
            <span className="absolute bottom-0 right-0 size-3 border-b border-r border-white/70" />
            {interactionHint}
          </p>
        </div>

        <div ref={blackoutRef} className="pointer-events-none absolute inset-0 bg-black opacity-0" />
      </div>
    </section>
  );
}

