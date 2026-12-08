"use client";

import { motion } from "framer-motion";
import type { BirthdayLayout, ScheduleItem } from "@/types/invitation";
import { rowReveal } from "../layoutShared";

export function BirthdaySchedule({ layout, items }: { layout: BirthdayLayout; items: ScheduleItem[] }) {
  switch (layout) {
    case "candle":
      return <Bubbles items={items} />;
    case "neon":
      return <Setlist items={items} />;
    case "jubilee":
      return <LargePrint items={items} />;
  }
}

const TINTS = ["#F4A3A3", "#F7C873", "#9FD3C7", "#B9B4E8"];

/** Rounded cards, each time on its own coloured dot. */
function Bubbles({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="mx-auto max-w-xl space-y-3">
      {items.map((entry, index) => (
        <motion.li key={index} className="flex items-center gap-4 rounded-[2rem] bg-(--inv-card) p-3 pr-5 shadow-sm" {...rowReveal(index)}>
          <time
            className="font-display grid size-16 shrink-0 place-items-center rounded-full text-xs font-bold text-[#4A2E2E] tabular-nums"
            style={{ background: TINTS[index % TINTS.length] }}
          >
            {entry.time}
          </time>
          <div className="min-w-0">
            <p className="text-lg leading-snug font-bold break-words">{entry.title}</p>
            {entry.description && <p className="text-sm break-words text-(--inv-fg-2)">{entry.description}</p>}
          </div>
        </motion.li>
      ))}
    </ol>
  );
}

/** The night's set list: big glowing hours. */
function Setlist({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="mx-auto max-w-xl">
      {items.map((entry, index) => (
        <motion.li key={index} className="border-b border-(--inv-accent)/35 py-5 last:border-b-0" {...rowReveal(index)}>
          <time className="font-display text-3xl font-bold text-(--inv-accent) tabular-nums [text-shadow:0_0_0.5em_var(--inv-accent)]">
            {entry.time}
          </time>
          <p className="font-display mt-2 text-lg leading-snug break-words">{entry.title}</p>
          {entry.description && <p className="mt-1 text-sm break-words text-(--inv-fg-2)">{entry.description}</p>}
        </motion.li>
      ))}
    </ol>
  );
}

/** Generous type and clear separation. */
function LargePrint({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="mx-auto max-w-xl divide-y divide-[#B8893A]/60 border-y-2 border-[#B8893A]">
      {items.map((entry, index) => (
        <motion.li key={index} className="py-6 text-center" {...rowReveal(index)}>
          <time className="font-serif text-4xl font-semibold text-(--inv-accent) lining-nums tabular-nums">{entry.time}</time>
          <p className="font-serif mt-1 text-2xl leading-snug font-semibold break-words">{entry.title}</p>
          {entry.description && <p className="mt-1 text-base break-words text-(--inv-fg-2)">{entry.description}</p>}
        </motion.li>
      ))}
    </ol>
  );
}
