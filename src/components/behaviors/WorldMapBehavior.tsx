"use client";
// Ported from the live "Trust & Global Scale" script: positions the hub beacons over the map image
// using their data-gx / data-gy fractions, accounting for how the image letterboxes inside its column.
import { useEffect } from "react";

const NAT_W = 1009;
const NAT_H = 666;

export default function WorldMapBehavior() {
  useEffect(() => {
    const mapCol = document.getElementById("gsMapCol");
    const img = document.getElementById("gsMapImg") as HTMLImageElement | null;
    if (!mapCol) return;
    const beacons = mapCol.querySelectorAll<HTMLElement>(".wp-beacon");
    const place = () => {
      const cW = mapCol.offsetWidth;
      const cH = mapCol.offsetHeight;
      if (!cW || !cH) return;
      const scale = Math.min(cW / NAT_W, cH / NAT_H);
      const rendW = NAT_W * scale;
      const rendH = NAT_H * scale;
      const offL = (cW - rendW) / 2;
      const offT = (cH - rendH) / 2;
      beacons.forEach((b) => {
        const gx = parseFloat(b.getAttribute("data-gx") || "0");
        const gy = parseFloat(b.getAttribute("data-gy") || "0");
        b.style.left = (offL + gx * rendW).toFixed(2) + "px";
        b.style.top = (offT + gy * rendH).toFixed(2) + "px";
        b.style.visibility = "visible";
      });
    };
    if (img && !img.complete) img.addEventListener("load", place);
    else place();
    window.addEventListener("resize", place);
    const timers = [60, 200, 500, 1000].map((t) => setTimeout(place, t));
    return () => {
      window.removeEventListener("resize", place);
      img?.removeEventListener("load", place);
      timers.forEach(clearTimeout);
    };
  }, []);
  return null;
}
