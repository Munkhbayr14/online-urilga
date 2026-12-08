"use client";

import type { BirthdayLayout } from "@/types/invitation";
import { COUNTDOWN_UNITS, showUnit, type Duration } from "../layoutShared";

const STYLES: Record<BirthdayLayout, { list: string; unit: string; digit: string; label: string }> = {
  // Soft round bubbles.
  candle: {
    list: "grid-cols-4 gap-2 sm:gap-5",
    unit: "grid aspect-square place-content-center rounded-full bg-(--inv-card) shadow-[0_14px_28px_-16px_var(--inv-accent)]",
    digit: "font-display text-[clamp(1.35rem,6.5vw,2.75rem)] font-bold text-(--inv-accent)",
    label: "text-[10px]",
  },
  // Lit club signage.
  neon: {
    list: "grid-cols-4 gap-2 sm:gap-4",
    unit: "rounded-xl border border-(--inv-accent) py-4 shadow-[0_0_16px_color-mix(in_srgb,var(--inv-accent)_60%,transparent)]",
    digit: "font-display text-[clamp(1.5rem,7vw,3rem)] font-bold [text-shadow:0_0_0.5em_var(--inv-accent)]",
    label: "text-[10px]",
  },
  // Two by two on phones, so the figures stay large for older eyes.
  jubilee: {
    list: "grid-cols-2 gap-3 sm:grid-cols-4",
    unit: "border-y border-[#B8893A] bg-(--inv-card) py-5",
    digit: "font-serif text-6xl font-semibold text-(--inv-accent) lining-nums",
    label: "text-sm",
  },
};

export function BirthdayCountdown({ layout, parts }: { layout: BirthdayLayout; parts: Duration | null }) {
  const style = STYLES[layout];
  return (
    <div className={`mx-auto grid max-w-xl ${style.list}`} role="timer" aria-live="off">
      {COUNTDOWN_UNITS.map(({ key, label }) => (
        <div key={key} className={`text-center ${style.unit}`}>
          <p className={`${style.digit} leading-none tabular-nums`}>{showUnit(parts?.[key])}</p>
          <p className={`${style.label} mt-1.5 tracking-[0.1em] text-(--inv-fg-2) uppercase`}>{label}</p>
        </div>
      ))}
    </div>
  );
}
