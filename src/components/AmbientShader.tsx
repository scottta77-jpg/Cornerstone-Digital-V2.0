"use client";

import { useEffect, useState } from "react";
import { FluidShader } from "./FluidShader";

const BRAND_DARK: [number, number, number][] = [
  [0, 0, 0],
  [0, 0.36, 0.6],
  [0, 0.6, 1],
  [0.72, 0.96, 1],
];
const BRAND_LIGHT: [number, number, number][] = [
  [1, 1, 1],
  [0.8, 0.925, 1],
  [0.239, 0.694, 1],
  [0, 0.6, 1],
];
const MONO_DARK: [number, number, number][] = [
  [0, 0, 0],
  [0.15, 0.15, 0.17],
  [0.44, 0.45, 0.48],
  [0.9, 0.92, 0.95],
];
const MONO_LIGHT: [number, number, number][] = [
  [1, 1, 1],
  [0.9, 0.9, 0.92],
  [0.58, 0.59, 0.62],
  [0.13, 0.14, 0.16],
];

export default function AmbientShader({
  className = "",
  tone = "brand",
}: {
  className?: string;
  tone?: "brand" | "mono";
}) {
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
  const colors =
    tone === "mono"
      ? isLight
        ? MONO_LIGHT
        : MONO_DARK
      : isLight
      ? BRAND_LIGHT
      : BRAND_DARK;

  return (
    <div aria-hidden={true} className={`pointer-events-none ${className}`}>
      <FluidShader className="size-full" colors={colors} colorCount={4} />
    </div>
  );
}

