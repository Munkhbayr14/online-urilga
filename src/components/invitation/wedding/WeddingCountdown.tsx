"use client";

import type { WeddingLayout } from "@/types/invitation";
import { COUNTDOWN_UNITS, showUnit, type Duration } from "../layoutShared";

const STYLES: Record<WeddingLayout, { list: string; unit: string; digit: string }> = {
  // Serif figures between hairlines, no boxes.
  classic: {
    list: "mx-auto max-w-xl divide-x divide-(--inv-accent)/35",
    unit: "py-1",
    digit: "font-serif text-[clamp(2.5rem,11vw,4.25rem)] lining-nums",
  },
  // Thin glowing figures on the open sky.
  starlit: {
    list: "mx-auto max-w-xl",
    unit: "py-1",
    digit:
      "text-[clamp(2.25rem,10vw,4rem)] font-extralight [text-shadow:0_0_0.5em_color-mix(in_srgb,var(--inv-accent)_70%,transparent)]",
  },
  // Double-framed blue blocks.
  hadag: {
    list: "gap-2 sm:gap-4",
    unit: "border border-(--inv-accent) bg-(--inv-card) py-4 outline outline-1 outline-offset-[-5px] outline-(--inv-accent)/40",
    digit: "font-serif text-[clamp(2.25rem,10vw,3.75rem)] font-semibold text-(--inv-accent) lining-nums",
  },
};

export function WeddingCountdown({ layout, parts }: { layout: WeddingLayout; parts: Duration | null }) {
  const style = STYLES[layout];
  return (
    <div className={`grid grid-cols-4 ${style.list}`} role="timer" aria-live="off">
      {COUNTDOWN_UNITS.map(({ key, label }) => (
        <div key={key} className={`text-center ${style.unit}`}>
          <p className={`${style.digit} leading-none tabular-nums`}>{showUnit(parts?.[key])}</p>
          <p className="mt-2 text-[10px] tracking-[0.18em] text-(--inv-fg-2) uppercase sm:text-[11px]">{label}</p>
        </div>
      ))}
    </div>
  );
}
