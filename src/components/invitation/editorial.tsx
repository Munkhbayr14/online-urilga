"use client";

import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import { useRef, type ReactNode } from "react";

/** The editorial art direction shared by the envelope and the invitation. */

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------- paper grain ------------------------------ */

const NOISE = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='180' height='180' filter='url(#n)'/></svg>",
)}")`;

/** A faint cotton-paper tooth over everything beneath it. */
export function Grain() {
  return <div aria-hidden className="pointer-events-none absolute inset-0 z-[30] opacity-[0.045]" style={{ backgroundImage: NOISE }} />;
}

/* ------------------------------ masked reveals ---------------------------- */

const rise: Variants = {
  hidden: { y: "112%" },
  show: { y: 0, transition: { duration: 1.1, ease: EASE } },
};

// The padding keeps descenders and the breve of «й» from being clipped.
const maskClass = "-my-[0.14em] block overflow-hidden py-[0.14em]";

/** Text that rises out of a mask as part of the parent's entrance (the hero). */
export function Mask({ children }: { children: ReactNode }) {
  return (
    <span className={maskClass}>
      <motion.span className="block" variants={rise}>
        {children}
      </motion.span>
    </span>
  );
}

/** The same rise, started when scrolled into view. */
export function Reveal({ children }: { children: ReactNode }) {
  return (
    // The observer watches the mask: the text inside starts out clipped, so it would never be "in view".
    <motion.span className={maskClass} initial="hidden" whileInView="show" viewport={{ once: true }}>
      <motion.span className="block" variants={rise}>
        {children}
      </motion.span>
    </motion.span>
  );
}

/* --------------------------------- parallax ------------------------------- */

/** Drifts its content against the scroll. */
export function Parallax({ children, distance = 28, className = "" }: { children: ReactNode; distance?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  return (
    <div ref={ref} className={className}>
      <motion.div className="size-full" style={{ y: reduceMotion ? 0 : y }}>
        {children}
      </motion.div>
    </div>
  );
}

/* -------------------------------- line art -------------------------------- */

const draw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: { pathLength: 1, opacity: 1, transition: { duration: 1.6, ease: "easeInOut" } },
};

function Stroke({ d }: { d: string }) {
  return <motion.path d={d} variants={draw} />;
}

const art = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 0.8,
  strokeLinecap: "round",
  initial: "hidden",
  whileInView: "show",
  viewport: { once: true },
} as const;

/** A leafy sprig reaching left; mirror it for the right-hand side. */
export function Sprig({ className = "" }: { className?: string }) {
  return (
    <motion.svg aria-hidden viewBox="0 0 64 22" className={className} {...art}>
      <Stroke d="M62 12C48 12 40 8 26 11S9 15 3 9" />
      <Stroke d="M48 10.4C46 4.5 40 3 36 4C38 8.5 43 11 48 10.4Z" />
      <Stroke d="M37 9.6C37 15 32 19 27 19C28 14.5 32 10.5 37 9.6Z" />
      <Stroke d="M24 11.4C21 6.5 16 5.5 12.5 6.5C14.5 10 19 12 24 11.4Z" />
      <Stroke d="M16 12.6C15 16 12 18 8.5 18C9.5 15 12 13 16 12.6Z" />
      <Stroke d="M3 9a1.8 1.8 0 1 1 .1 0" />
    </motion.svg>
  );
}

/** A flourish that curls into a corner; position and rotate it with classes. */
export function CornerFlourish({ className = "" }: { className?: string }) {
  return (
    <motion.svg aria-hidden viewBox="0 0 100 100" className={`pointer-events-none text-(--inv-accent) ${className}`} {...art}>
      <Stroke d="M4 96C4 46 40 6 96 4" />
      <Stroke d="M10 70C20 66 28 56 28 46C18 48 11 58 10 70Z" />
      <Stroke d="M24 42C36 40 46 32 48 22C36 22 27 30 24 42Z" />
      <Stroke d="M47 20C57 22 68 17 73 8C61 5 51 10 47 20Z" />
      <Stroke d="M8 82C16 82 22 86 24 92C18 94 11 90 8 82Z" />
      <Stroke d="M14 60C8 54 6 46 8 40C14 44 17 52 14 60Z" />
      <Stroke d="M96 4c-4 8-14 8-12 1s9-3 7 0" />
    </motion.svg>
  );
}
