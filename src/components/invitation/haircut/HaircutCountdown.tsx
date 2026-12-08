"use client";

import type { HaircutLayout } from "@/types/invitation";
import { COUNTDOWN_UNITS, showUnit, type Duration } from "../layoutShared";

const STYLES: Record<HaircutLayout, { list: string; unit: string; digit: string }> = {
  // Gold double frames.
  heritage: {
    list: "gap-2 sm:gap-4",
    unit: "border border-(--inv-accent) py-4 outline outline-1 outline-offset-[-5px] outline-(--inv-accent)/50",
    digit: "font-serif text-[clamp(2.25rem,10vw,3.75rem)] text-(--inv-accent) lining-nums",
  },
  // Toy blocks, tipped this way and that.
  party: {
    list: "gap-2 sm:gap-4",
    unit: "rounded-2xl py-4 shadow-md odd:-rotate-3 even:rotate-3 nth-1:bg-[#FFD9BD] nth-2:bg-[#BFE6DA] nth-3:bg-[#FBD0D9] nth-4:bg-[#CFDEF7]",
    digit: "font-display text-[clamp(1.5rem,7vw,2.75rem)] font-bold",
  },
  // Numbers standing on the horizon.
  steppe: {
    list: "border-b-4 border-(--inv-accent)",
    unit: "pb-4",
    digit: "text-[clamp(2.25rem,11vw,4.5rem)] font-extrabold tracking-tight",
  },
};

export function HaircutCountdown({ layout, parts }: { layout: HaircutLayout; parts: Duration | null }) {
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
