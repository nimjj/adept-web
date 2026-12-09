/* eslint-disable */
// @ts-nocheck
"use client";
// Ported from the live page's inline hero script: 7-slide carousel (7s pause, dot progress fill).
// Drives the server-rendered hero markup by id/class. (The original script also had a sphere-canvas
// animation, but its #txhCanvas element does not exist on the live page, so it never ran; omitted.)
import { useEffect } from "react";

function initSlider(): () => void {
  const TOTAL    = 7;
  const PAUSE_MS = 7000;
  const TRANS_MS = 1200;
  let current = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const exits: ReturnType<typeof setTimeout>[] = [];

  const track = document.getElementById('txhTrack');
  if (!track) return () => {};
  const slides = track.querySelectorAll<HTMLElement>('.txh-slide');
  const dots   = document.querySelectorAll<HTMLElement>('#txhDots .txh-dot');

  function getFill(dot: HTMLElement) { return dot.querySelector<HTMLElement>('.txh-dot-fill')!; }
  function _unused(dot: HTMLElement) { return dot.querySelector('.txh-dot-fill'); }

  function goTo(next: number) {
    if (next === current) return;
    const prev = current;
    slides[prev].classList.remove('txh-active');
    slides[prev].classList.add('txh-exit');
    exits.push(setTimeout(() => slides[prev].classList.remove('txh-exit'), TRANS_MS));

    current = next;
    slides[current].classList.add('txh-active');

    dots.forEach((d,i) => {
      const isActive = i === current;
      d.classList.toggle('txh-dot-active', isActive);
      const fill = getFill(d);
      fill.style.transition = 'none';
      fill.style.width = '0%';
    });
  }

  function startFill() {
    const fill = getFill(dots[current]);
    fill.style.transition = 'none';
    fill.style.width = '0%';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fill.style.transition = `width ${PAUSE_MS}ms linear`;
      fill.style.width = '100%';
    }));
  }

  function next() {
    goTo((current + 1) % TOTAL);
    startFill();
    if (timer) clearTimeout(timer);
    timer = setTimeout(next, PAUSE_MS);
  }

  dots.forEach(d => {
    d.addEventListener('click', () => {
      const i = parseInt(d.dataset.i || '0');
      goTo(i);
      startFill();
      if (timer) clearTimeout(timer);
      timer = setTimeout(next, PAUSE_MS);
    });
  });

  const onClicks: Array<[HTMLElement, () => void]> = [];
  // init
  startFill();
  timer = setTimeout(next, PAUSE_MS);
  return () => { if (timer) clearTimeout(timer); exits.forEach(clearTimeout); };
}

export default function HomeHeroBehavior() {
  useEffect(() => {
    return initSlider();
  }, []);
  return null;
}
