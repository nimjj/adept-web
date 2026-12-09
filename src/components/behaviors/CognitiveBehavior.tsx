"use client";
// Ported from the live Cognitive AI page: waveform bar heights/timings, typewriter line, and the dashed
// connector lines between the middle-column tags.
import { useEffect } from "react";

const HEIGHTS = [
  10, 20, 36, 26, 42, 16, 50, 32, 46, 18, 54, 28, 46, 14, 40, 24, 52, 34, 48, 12, 38, 22, 56, 30, 44, 18, 50, 26, 42, 20, 52, 14, 46, 28, 54, 22, 40, 16, 48, 24, 34, 12, 42, 22, 50, 18, 38, 26, 44, 20, 52, 30, 46, 10, 36, 20, 48, 28, 40, 14, 50, 22,
];
const TEXT = "This is unacceptable. I want to speak to a manager right now.";

export default function CognitiveBehavior() {
  useEffect(() => {
    // waveform: bars are already in the markup; give each its min/max height and timing
    const bars = document.querySelectorAll<HTMLElement>("#waveform-bars .wv-bar");
    bars.forEach((b, i) => {
      const h = HEIGHTS[i % HEIGHTS.length];
      const minH = Math.max(4, Math.round(h * 0.28));
      b.style.setProperty("--min-h", `${minH}px`);
      b.style.setProperty("--max-h", `${h}px`);
      b.style.animationDelay = `${(Math.random() * 0.65).toFixed(2)}s`;
      b.style.animationDuration = `${(0.45 + Math.random() * 0.9).toFixed(2)}s`;
      b.style.height = `${minH}px`;
    });

    // typewriter
    const el = document.getElementById("typing-text");
    let i = 0;
    let dir = 1;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      if (!el) return;
      el.textContent = TEXT.slice(0, i);
      if (dir === 1) {
        i++;
        if (i > TEXT.length) {
          dir = -1;
          timer = setTimeout(tick, 2600);
          return;
        }
      } else {
        i--;
        if (i < 0) {
          dir = 1;
          timer = setTimeout(tick, 500);
          return;
        }
      }
      timer = setTimeout(tick, dir === 1 ? 46 : 20);
    };
    tick();

    // dashed connectors
    const draw = () => {
      const mid = document.getElementById("middle-col");
      const svg = document.getElementById("connector-svg");
      const tagS = document.getElementById("tag-sentiment");
      const tagI = document.getElementById("tag-intent");
      if (!mid || !svg || !tagS || !tagI) return;
      const mR = mid.getBoundingClientRect();
      const toL = (r: DOMRect) => ({ left: r.left - mR.left, right: r.right - mR.left, midY: r.top - mR.top + r.height / 2 });
      const sL = toL(tagS.getBoundingClientRect());
      const iL = toL(tagI.getBoundingClientRect());
      const W = mR.width;
      const H = mR.height;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const lines: [number, number, number, number][] = [
        [0, H * 0.3, sL.left, sL.midY],
        [0, H * 0.7, iL.left, iL.midY],
        [sL.right, sL.midY, W, H * 0.38],
        [iL.right, iL.midY, W, H * 0.62],
      ];
      svg.innerHTML = lines
        .map(([x1, y1, x2, y2]) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(148,163,184,0.28)" stroke-width="1.4" stroke-dasharray="4 6" stroke-linecap="round"/>`)
        .join("");
    };
    draw();
    window.addEventListener("resize", draw);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", draw);
    };
  }, []);
  return null;
}
