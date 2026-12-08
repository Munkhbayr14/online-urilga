"use client";

import { motion, type HTMLMotionProps, type Variants } from "framer-motion";
import { PenLine } from "lucide-react";
import { createContext, use, type ReactNode } from "react";
import { ORNAMENTS, type OrnamentKey } from "@/lib/ornaments";
import type { MotifKey } from "@/types/invitation";
import { Mask, Reveal, Sprig } from "./editorial";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** One line of the hero's staggered entrance. */
export const heroItem: Variants = {
  hidden: { opacity: 0, y: 24, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE_OUT } },
};

/**
 * A name that shrinks until its longest word fits on one line, so long names
 * never break mid-word. `glyph` is the font's average letter width in em.
 */
export function FitName({ text, glyph }: { text: string; glyph: number }) {
  const longest = Math.max(1, ...text.split(/[\s-]+/).map((word) => word.length));
  return (
    <span className="block [container-type:inline-size]">
      <span className="block" style={{ fontSize: `min(1em, ${(100 / (longest * glyph)).toFixed(2)}cqi)` }}>
        <Mask>{text}</Mask>
      </span>
    </span>
  );
}

/** Section that fades/slides in once when scrolled into view. */
export function RevealSection({ children, className = "", ...rest }: HTMLMotionProps<"section">) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, ease: EASE_OUT }}
      className={`relative mx-auto w-full max-w-3xl px-6 py-24 sm:py-28 ${className}`}
      {...rest}
    >
      {children}
    </motion.section>
  );
}

/** The template's background motif, so dividers can echo its ornament. */
export const MotifContext = createContext<MotifKey>("none");

/** Botanical divider: two sprigs around the template's хээ, else a small bud. */
export function Ornament({ className = "" }: { className?: string }) {
  const motif = use(MotifContext);
  const ornament = motif in ORNAMENTS ? ORNAMENTS[motif as OrnamentKey] : null;
  return (
    <span aria-hidden className={`flex items-center justify-center gap-2.5 text-(--inv-accent) ${className}`}>
      <Sprig className="h-5 w-14 shrink-0" />
      {ornament ? (
        <svg
          viewBox={`${-ornament.extent[0]} ${-ornament.extent[1]} ${2 * ornament.extent[0]} ${2 * ornament.extent[1]}`}
          className="h-6 shrink-0"
          style={{ aspectRatio: `${ornament.extent[0]} / ${ornament.extent[1]}` }}
        >
          <path d={ornament.d} fill="none" stroke="currentColor" strokeWidth={1} strokeLinejoin="round" />
        </svg>
      ) : (
        <span className="size-1.5 rounded-full bg-current" />
      )}
      <Sprig className="h-5 w-14 shrink-0 -scale-x-100" />
    </span>
  );
}

/** Host-only "edit this part" button. Guests never see it: it renders only when the canvas gets `onEdit`. */
export function EditButton({ onClick, label, className = "" }: { onClick: () => void; label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full bg-(--inv-accent)/10 px-4 font-sans text-xs font-semibold text-(--inv-accent) transition hover:bg-(--inv-accent)/18 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--inv-accent)/30 ${className}`}
    >
      <PenLine className="size-3.5" aria-hidden />
      {label}
    </button>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  id,
  onEdit,
  editLabel = "Засах",
}: {
  eyebrow: string;
  title: ReactNode;
  id?: string;
  onEdit?: () => void;
  editLabel?: string;
}) {
  return (
    <header className="mb-14 text-center">
      <p className="text-[11px] tracking-[0.25em] uppercase opacity-70">{eyebrow}</p>
      <h2 id={id} className="font-serif mt-4 text-5xl leading-[0.95] font-light tracking-tight text-balance lining-nums md:text-7xl">
        <Reveal>{title}</Reveal>
      </h2>
      <Ornament className="mt-7" />
      {onEdit && <EditButton onClick={onEdit} label={editLabel} className="mt-6" />}
    </header>
  );
}
