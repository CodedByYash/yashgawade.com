"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/**
 * Eased wheel/touch scrolling for the whole site. Anchor links glide to their
 * target (the sticky-header offset comes from `scroll-padding-top`), and it
 * stays off for people who ask for reduced motion. Scrollable overlays opt out
 * with `data-lenis-prevent`.
 */
export function SmoothScroll() {
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (query.matches) return;
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -76 } });
    let frame = requestAnimationFrame(function raf(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    });
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);
  return null;
}
