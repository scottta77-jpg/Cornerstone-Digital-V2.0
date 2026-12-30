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
  FluidField,
  ParticleCloud,
} from "./webglUtils";

export type ServiceIconType = "browser" | "code" | "nib" | "bag" | "growth";

export interface ServiceBentoItem {
  title: string;
  description: string;
  tags: string[];
  icon: ServiceIconType;
}

const COL_SPANS = [
  "md:col-span-4",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-2",
  "md:col-span-2",
] as const;

const ICON_PAINTERS: Record<ServiceIconType, (ctx: CanvasRenderingContext2D) => void> = {
  browser: (ctx) => {
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.roundRect(56, 96, 400, 320, 40);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(56, 168);
    ctx.lineTo(456, 168);
    ctx.stroke();
    [108, 148, 188].forEach((cx) => {
      ctx.beginPath();
      ctx.arc(cx, 132, 12, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.beginPath();
    ctx.roundRect(104, 212, 150, 160, 18);
    ctx.roundRect(282, 212, 126, 66, 16);
    ctx.roundRect(282, 300, 126, 72, 16);
    ctx.fill();
  },
  code: (ctx) => {
    ctx.lineWidth = 40;
    ctx.beginPath();
    ctx.moveTo(186, 140);
    ctx.lineTo(82, 256);
    ctx.lineTo(186, 372);
    ctx.moveTo(326, 140);
    ctx.lineTo(430, 256);
    ctx.lineTo(326, 372);
    ctx.moveTo(292, 104);
    ctx.lineTo(220, 408);
    ctx.stroke();
  },
  nib: (ctx) => {
    ctx.beginPath();
    ctx.moveTo(256, 58);
    ctx.lineTo(392, 258);
    ctx.quadraticCurveTo(330, 370, 256, 456);
    ctx.quadraticCurveTo(182, 370, 120, 258);
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(256, 250, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(256, 280);
    ctx.lineTo(256, 460);
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
  },
  bag: (ctx) => {
    ctx.beginPath();
    ctx.roundRect(104, 188, 304, 268, 34);
    ctx.fill();
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.arc(256, 196, 84, Math.PI, 0);
    ctx.stroke();
  },
  growth: (ctx) => {
    ctx.beginPath();
    ctx.roundRect(84, 334, 76, 112, 12);
    ctx.roundRect(190, 276, 76, 170, 12);
    ctx.roundRect(296, 206, 76, 240, 12);
    ctx.fill();
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(84, 250);
    ctx.lineTo(210, 160);
    ctx.lineTo(290, 206);
    ctx.lineTo(414, 92);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(448, 62);
    ctx.lineTo(446, 152);
    ctx.lineTo(360, 66);
    ctx.closePath();
    ctx.fill();
  },
};

function createIconParticleGeometry(
  icon: ServiceIconType,
  count: number,
  worldSpan: number
): THREE.BufferGeometry {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const paint = () => {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#fff";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ICON_PAINTERS[icon](ctx);
  };

  paint();
  const crisp = ctx.getImageData(0, 0, 512, 512).data;
  ctx.filter = "blur(14px)";
  paint();
  ctx.filter = "none";
  const blurred = ctx.getImageData(0, 0, 512, 512).data;

  const pixels: number[] = [];
  for (let i = 0; i < 512 * 512; i++) {
    if (crisp[i * 4] > 128) pixels.push(i);
  }

  const home = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const rand = new Float32Array(count);
  const scale = worldSpan / 512;

  for (let i = 0; i < count; i++) {
    const idx = pixels[Math.floor(Math.random() * pixels.length)];
    const px = (idx % 512) + Math.random() - 0.5;
    const py = Math.floor(idx / 512) + Math.random() - 0.5;
    const depth = blurred[idx * 4] / 255;

    home[i * 3] = (px - 256) * scale;
    home[i * 3 + 1] = (256 - py) * scale;
    home[i * 3 + 2] = (Math.random() * 2 - 1) * Math.sqrt(depth) * worldSpan * 0.08;

    const ang = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random()) * worldSpan * 0.9;
    scatter[i * 3] = Math.cos(ang) * rad;
    scatter[i * 3 + 1] = Math.sin(ang) * rad * 0.7;
    scatter[i * 3 + 2] = (Math.random() - 0.5) * worldSpan;
    rand[i] = Math.random();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(home, 3));
  geo.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
  geo.setAttribute("aRandom", new THREE.BufferAttribute(rand, 1));
  geo.computeBoundingSphere();
  return geo;
}

export default function ServicesParticleBento({
  label,
  title,
  description,
  items,
}: {
  label: string;
  title: string;
  description: string;
  items: ServiceBentoItem[];
}) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [nearView, setNearView] = useState(false);

  useEffect(() => {
    const gridWrap = gridRef.current;
    if (!gridWrap) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearView(true);
          io.disconnect();
        }
      },
      { rootMargin: "100% 0px" }
    );
    io.observe(gridWrap);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const cards = cardRefs.current.filter(Boolean) as HTMLLIElement[];
    if (!cards.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).dataset.inview = "true";
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [items]);

  useEffect(() => {
    if (!nearView) return;
    const canvasHost = canvasHostRef.current;
    const gridWrap = gridRef.current;
    if (!canvasHost || !gridWrap) return;

    const renderer = createWebGLRenderer({ antialias: true, alpha: true });
    if (!renderer) return;

    const budget = createFrameBudget();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dpr = Math.min(window.devicePixelRatio, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x000000, 0);
    canvasHost.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
    renderer.setScissorTest(true);

    const isMobile = window.innerWidth < 768;

    const makeSlotScene = (item: ServiceBentoItem) => {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);
      camera.position.z = 6.5;

      const geo = createIconParticleGeometry(item.icon, isMobile ? 3200 : 5200, 3.1);
      const home = (geo.attributes.position.array as Float32Array).slice();
      const cloud = new ParticleCloud(
        home,
        geo.attributes.aScatter.array as Float32Array,
        geo.attributes.aRandom.array as Float32Array,
        3
      );

      const depth = new Float32Array(cloud.count);
      for (let i = 0; i < cloud.count; i++) depth[i] = home[i * 3 + 2];
      geo.setAttribute("aDepth", new THREE.BufferAttribute(depth, 1));

      const posAttr = new THREE.BufferAttribute(cloud.pos, 3);
      posAttr.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute("position", posAttr);

      const material = new THREE.ShaderMaterial({
        vertexShader: BEAD_VERTEX_SHADER,
        fragmentShader: BEAD_FRAGMENT_SHADER,
        uniforms: {
          uSize: { value: 0.038 },
          uScale: { value: 1 },
          uForm: { value: 0 },
          uDepthTone: { value: 1.2 },
          uTime: { value: 0 },
          uDrift: { value: reducedMotion ? 0 : 0.01 },
          uAlpha: { value: 1 },
        },
        transparent: true,
      });

      const points = new THREE.Points(geo, material);
      points.frustumCulled = false;
      const group = new THREE.Group();
      group.add(points);
      scene.add(group);

      return {
        scene,
        camera,
        geometry: geo,
        material,
        points,
        group,
        cloud,
        positions: posAttr,
        field: new FluidField(),
        ndc: new THREE.Vector2(9, 9),
        inside: false,
        seenAt: -1,
      };
    };

    const slots: ReturnType<typeof makeSlotScene>[] = [];
    let spawnTimer = 0;
    const spawnNext = (idx: number) => {
      slots[idx] = makeSlotScene(items[idx]);
      if (idx + 1 < items.length) {
        spawnTimer = window.setTimeout(() => spawnNext(idx + 1), 0);
      }
    };
    if (items.length) spawnTimer = window.setTimeout(() => spawnNext(0), 0);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio, 1.75) * budget.scale();
      renderer.setPixelRatio(dpr);
      renderer.setSize(gridWrap.clientWidth, gridWrap.clientHeight, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(gridWrap);

    const pointerCleanups: (() => void)[] = [];
    slotRefs.current.forEach((slotEl, idx) => {
      const cardEl = slotEl?.closest("li");
      if (!slotEl || !cardEl) return;
      const onMove = (e: PointerEvent) => {
        const s = slots[idx];
        if (!s) return;
        const rect = slotEl.getBoundingClientRect();
        s.ndc.set(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        s.inside = true;
      };
      const onLeave = () => {
        const s = slots[idx];
        if (!s) return;
        s.inside = false;
        s.ndc.set(9, 9);
      };
      cardEl.addEventListener("pointermove", onMove);
      cardEl.addEventListener("pointerleave", onLeave);
      pointerCleanups.push(() => {
        cardEl.removeEventListener("pointermove", onMove);
        cardEl.removeEventListener("pointerleave", onLeave);
      });
    });

    let active = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
      },
      { rootMargin: "0px 0px 60% 0px" }
    );
    io.observe(gridWrap);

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
    const tick = (nowMs: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
      lastMs = nowMs;
      if (!active || lost || document.hidden) {
        prevDrawMs = -1;
        return;
      }
      if (prevDrawMs > 0 && budget.measure(nowMs - prevDrawMs)) resize();
      prevDrawMs = nowMs;

      const wrapRect = gridWrap.getBoundingClientRect();
      const winH = window.innerHeight;

      slots.forEach((slot, idx) => {
        const slotEl = slotRefs.current[idx];
        if (!slotEl || !slot) return;
        const rect = slotEl.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > winH * 1.6 || rect.width === 0) return;

        const onScreen = rect.top < winH;
        if (slot.seenAt < 0) slot.seenAt = nowMs;

        const u = slot.material.uniforms;
        const form = reducedMotion ? 1 : Math.min(1, (nowMs - slot.seenAt) / 700);
        u.uForm.value = form;
        slot.camera.aspect = rect.width / rect.height;
        slot.camera.position.z = Math.max(
          6.5,
          6.5 / Math.min(1, slot.camera.aspect * 1.1)
        );
        slot.camera.updateProjectionMatrix();
        slot.camera.updateMatrixWorld();

        u.uScale.value =
          (rect.height * dpr) /
          (2 * Math.tan(THREE.MathUtils.degToRad(slot.camera.fov / 2)));

        if (!reducedMotion) {
          slot.group.rotation.set(
            Math.sin(nowMs / 2300 + idx) * 0.08,
            Math.sin(nowMs / 2900 + idx * 1.7) * 0.22,
            0
          );
        }
        slot.group.updateMatrixWorld(true);

        slot.field.update(
          dt,
          slot.inside && form > 0.6
            ? { u: (slot.ndc.x + 1) / 2, v: (slot.ndc.y + 1) / 2 }
            : null,
          slot.camera.aspect
        );

        const viewSpanY =
          2 *
          slot.camera.position.distanceTo(new THREE.Vector3()) *
          Math.tan(THREE.MathUtils.degToRad(slot.camera.fov / 2));
        u.uTime.value = nowMs / 1000;
        if (
          slot.cloud.step(
            dt,
            nowMs,
            slot.field,
            slot.points,
            slot.camera,
            { x: viewSpanY * slot.camera.aspect, y: viewSpanY },
            form
          )
        ) {
          slot.positions.needsUpdate = true;
        }

        if (!onScreen) return;
        const sx = rect.left - wrapRect.left;
        const sy = wrapRect.bottom - rect.bottom;
        renderer.setViewport(sx, sy, rect.width, rect.height);
        renderer.setScissor(sx, sy, rect.width, rect.height);
        renderer.render(slot.scene, slot.camera);
      });
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(spawnTimer);
      pointerCleanups.forEach((fn) => fn());
      domEl.removeEventListener("webglcontextlost", onLost);
      domEl.removeEventListener("webglcontextrestored", onRestored);
      ro.disconnect();
      io.disconnect();
      slots.forEach((s) => {
        s.geometry.dispose();
        s.material.dispose();
      });
      disposeWebGLRenderer(renderer);
      domEl.remove();
    };
  }, [nearView, items]);

  return (
    <section aria-label={label} className="relative bg-black px-6 py-28 text-white md:px-12 md:py-40">
      <div className="mx-auto flex max-w-6xl flex-col gap-14 md:gap-20">
        <div className="flex flex-col gap-6 md:max-w-3xl">
          <p className="text-xs uppercase tracking-[0.25em] text-white/50">{label}</p>
          <MarkerText
            as="h2"
            className="works-serif works-platinum text-[clamp(3rem,7vw,7rem)] leading-[0.9] tracking-tight"
          >
            {title}
          </MarkerText>
          <p className="max-w-xl text-base text-white/60 md:text-lg">{description}</p>
        </div>

        <div ref={gridRef} className="relative">
          <div ref={canvasHostRef} className="pointer-events-none absolute inset-0 z-10" />
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-6">
            {items.map((item, idx) => (
              <li
                key={item.title}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{ transitionDelay: `${(idx % 3) * 80}ms` }}
                className={`works-reveal-item group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05] ${
                  COL_SPANS[idx % COL_SPANS.length]
                }`}
              >
                <div
                  ref={(el) => {
                    slotRefs.current[idx] = el;
                  }}
                  className={`relative w-full ${idx === 0 ? "aspect-[16/8]" : "aspect-[16/11]"}`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.08)_1px,transparent_1.5px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-3 p-6 pt-0 md:p-8 md:pt-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="works-serif text-[clamp(2rem,3vw,2.75rem)] leading-[0.95] tracking-tight">
                      {item.title}
                    </h3>
                    <p className="font-mono text-xs tracking-[0.2em] text-white/40">
                      {String(idx + 1).padStart(2, "0")}
                    </p>
                  </div>
                  <p className="max-w-md text-sm text-white/60 md:text-base">
                    {item.description}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-2">
                    {item.tags.map((tag) => (
                      <p
                        key={tag}
                        className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/70"
                      >
                        {tag}
                      </p>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

