"use client";

import { useEffect, useState } from "react";

interface ScrollAwayOptions {
  /** Never "away" above this scroll offset (px). */
  threshold?: number;
  /** Distance (px) to travel in one direction before the state flips. */
  tolerance?: number;
  /** Treat the last N px of the page as "not away" so controls come back at the end. */
  bottomZone?: number;
}

/**
 * `true` while the reader is scrolling *down* the page (past `threshold`),
 * `false` when they scroll back up, reach the top or reach the bottom.
 * Used to tuck floating chrome away on small screens, like mobile browser toolbars.
 */
export function useScrollAway(
  enabled: boolean,
  { threshold = 140, tolerance = 12, bottomZone = 48 }: ScrollAwayOptions = {},
): boolean {
  const [away, setAway] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let lastY = window.scrollY;
    let anchorY = lastY;
    let direction = 0;
    let frame = 0;

    const evaluate = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const atBottom = y + window.innerHeight >= document.documentElement.scrollHeight - bottomZone;
      if (y < threshold || atBottom) {
        setAway(false);
      } else {
        const delta = y - lastY;
        if (delta !== 0 && Math.sign(delta) !== direction) {
          direction = Math.sign(delta);
          anchorY = lastY;
        }
        if (Math.abs(y - anchorY) > tolerance) setAway(direction > 0);
      }
      lastY = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(evaluate);
    };
    // Re-sync once when (re)enabled – the page may have been reset to the top meanwhile.
    frame = requestAnimationFrame(evaluate);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [enabled, threshold, tolerance, bottomZone]);

  return enabled && away;
}
