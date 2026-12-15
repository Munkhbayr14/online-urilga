"use client";

import type { HousewarmingLayout } from "@/types/invitation";
import { COUNTDOWN_UNITS, showUnit, type Duration } from "../layoutShared";

const STYLES: Record<HousewarmingLayout, { list: string; unit: string; digit: string }> = {
  // Little gold doorways.
  keys: {
    list: "gap-2 sm:gap-4",
    unit: "rounded-t-full rounded-b-2xl border border-(--inv-accent)/45 pt-7 pb-4",
    digit: "font-serif text-[clamp(1.9rem,8.5vw,3.25rem)] text-(--inv-accent) lining-nums",
  },
  // Lit windows: a warm sill under each number.
  window: {
    list: "gap-2 sm:gap-4",
    unit: "rounded-2xl border-b-4 border-(--inv-accent) bg-(--inv-card) py-4 shadow-md ring-1 ring-(--inv-line)",
    digit: "font-display text-[clamp(1.6rem,7.5vw,2.75rem)] font-bold",
  },
  // Embers in a soft glow.
  hearth: {
    list: "gap-2 sm:gap-4",
    unit: "flex aspect-square flex-col items-center justify-center rounded-full bg-(--inv-accent)/12 ring-1 ring-(--inv-accent)/40",
    digit: "font-serif text-[clamp(1.6rem,7.5vw,3rem)] font-semibold text-(--inv-accent) lining-nums",
  },
};

export function HousewarmingCountdown({ layout, parts }: { layout: HousewarmingLayout; parts: Duration | null }) {
  const style = STYLES[layout];
  return (
    <div className={`mx-auto grid max-w-xl grid-cols-4 ${style.list}`} role="timer" aria-live="off">
      {COUNTDOWN_UNITS.map(({ key, label }) => (
        <div key={key} className={`text-center ${style.unit}`}>
          <p className={`${style.digit} leading-none tabular-nums`}>{showUnit(parts?.[key])}</p>
          <p className="mt-2 text-[10px] tracking-[0.15em] text-(--inv-fg-2) uppercase sm:text-[11px]">{label}</p>
        </div>
      ))}
    </div>
  );
}
