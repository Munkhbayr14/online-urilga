"use client";

import { motion } from "framer-motion";
import type { NewYearLayout, ScheduleItem } from "@/types/invitation";
import { rowReveal } from "../layoutShared";

export function NewYearSchedule({ layout, items }: { layout: NewYearLayout; items: ScheduleItem[] }) {
  switch (layout) {
    case "midnight":
      return <Lights items={items} />;
    case "ticket":
      return <Programme items={items} />;
    case "editorial":
      return <Index items={items} />;
  }
}

function Description({ text, className = "" }: { text?: string; className?: string }) {
  return text ? <p className={`mt-1 text-sm break-words text-(--inv-fg-2) ${className}`}>{text}</p> : null;
}

/** A string of lights down the evening, one lamp per item. */
function Lights({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="relative mx-auto max-w-xl">
      <span
        aria-hidden
        className="absolute top-2 bottom-2 left-[5.75rem] w-px bg-linear-to-b from-transparent via-(--inv-accent) to-transparent"
      />
      {items.map((entry, index) => (
        <motion.li key={index} className="grid grid-cols-[4.5rem_1fr] gap-10 pb-8 last:pb-0" {...rowReveal(index)}>
          <time className="font-display pt-1 text-right text-sm font-bold text-(--inv-accent) tabular-nums">{entry.time}</time>
          <div className="relative min-w-0">
            <span
              aria-hidden
              className="absolute top-2 -left-[1.55rem] size-2.5 rotate-45 bg-(--inv-accent) shadow-[0_0_12px_2px_var(--inv-accent)]"
            />
            <p className="text-lg leading-snug font-semibold break-words">{entry.title}</p>
            <Description text={entry.description} />
          </div>
        </motion.li>
      ))}
    </ol>
  );
}

/** A printed programme: title, dotted leader, time. */
function Programme({ items }: { items: ScheduleItem[] }) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-(--inv-accent)/45 p-1.5">
      <ol className="rounded-xl bg-(--inv-card) px-5 py-7 sm:px-8">
        {items.map((entry, index) => (
          <motion.li key={index} className="pb-6 last:pb-0" {...rowReveal(index)}>
            <div className="flex items-baseline gap-2">
              <p className="font-serif min-w-0 text-xl leading-snug break-words">{entry.title}</p>
              <span aria-hidden className="min-w-4 flex-1 border-b-2 border-dotted border-(--inv-accent)/45" />
              <time className="font-serif shrink-0 text-xl text-(--inv-accent) lining-nums tabular-nums">{entry.time}</time>
            </div>
            <Description text={entry.description} className="pr-16" />
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

/** A contents page: rows between hairlines. */
function Index({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="mx-auto max-w-xl border-t border-(--inv-fg)">
      {items.map((entry, index) => (
        <motion.li key={index} className="grid grid-cols-[4.5rem_1fr] gap-4 border-b border-(--inv-line) py-5" {...rowReveal(index)}>
          <time className="text-lg font-extrabold text-(--inv-accent) tabular-nums">{entry.time}</time>
          <div className="min-w-0">
            <p className="text-lg leading-snug font-bold break-words">{entry.title}</p>
            <Description text={entry.description} />
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
