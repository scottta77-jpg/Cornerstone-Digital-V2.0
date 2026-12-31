import type Lenis from "lenis";

let lenisInstance: Lenis | null = null;
let lockCount = 0;

export function setLenis(instance: Lenis | null) {
  lenisInstance = instance;
  if (typeof window !== "undefined") {
    (window as Window & { __lenis?: Lenis | null }).__lenis = instance;
  }
}

export function lockScroll() {
  if (lockCount++ > 0) return;
  lenisInstance?.stop();
  document.documentElement.style.overflow = "hidden";
}

export function unlockScroll() {
  if (lockCount === 0 || --lockCount > 0) return;
  lenisInstance?.start();
  document.documentElement.style.overflow = "";
}

export function scrollTopImmediate() {
  window.scrollTo(0, 0);
  lenisInstance?.scrollTo(0, { immediate: true });
}

