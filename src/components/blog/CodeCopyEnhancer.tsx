"use client";

import { useEffect } from "react";

const COPY_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path></svg>';
const CHECK_SVG =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';

async function copyText(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export default function CodeCopyEnhancer() {
  useEffect(() => {
    const article = document.querySelector("article.article");
    if (!article) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const wrappers: HTMLDivElement[] = [];

    article.querySelectorAll("pre").forEach((pre) => {
      if (pre.parentElement?.classList.contains("vv-code")) return;
      const wrap = document.createElement("div");
      wrap.className = "vv-code";
      pre.replaceWith(wrap);
      wrap.appendChild(pre);
      wrappers.push(wrap);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vv-code-copy";
      btn.innerHTML = COPY_SVG;
      btn.title = "Copy code";
      btn.setAttribute("aria-label", "Copy code to clipboard");
      btn.addEventListener("click", async () => {
        const txt = (pre.querySelector("code") ?? pre).textContent ?? "";
        const ok = await copyText(txt);
        btn.innerHTML = ok ? CHECK_SVG : COPY_SVG;
        btn.dataset.done = ok ? "true" : "false";
        btn.title = ok ? "Copied" : "Copy failed — press Ctrl+C";
        btn.setAttribute(
          "aria-label",
          ok ? "Code copied to clipboard" : "Copy failed"
        );
        timers.push(
          setTimeout(() => {
            btn.innerHTML = COPY_SVG;
            delete btn.dataset.done;
            btn.title = "Copy code";
            btn.setAttribute("aria-label", "Copy code to clipboard");
          }, 1800)
        );
      });
      wrap.appendChild(btn);
    });

    return () => {
      timers.forEach(clearTimeout);
      wrappers.forEach((w) => {
        const pre = w.querySelector("pre");
        if (pre) w.replaceWith(pre);
      });
    };
  }, []);

  return null;
}

