"use client";

import { motion } from "framer-motion";
import type { ScheduleItem, WeddingLayout } from "@/types/invitation";
import { rowReveal } from "../layoutShared";

export function WeddingSchedule({ layout, items }: { layout: WeddingLayout; items: ScheduleItem[] }) {
  switch (layout) {
    case "classic":
      return <OrderOfDay items={items} />;
    case "starlit":
      return <Constellation items={items} />;
    case "hadag":
      return <Framed items={items} />;
  }
}

function Description({ text }: { text?: string }) {
  return text ? <p className="mt-1 text-sm break-words text-(--inv-fg-2)">{text}</p> : null;
}

/** A centred order of the day, as on a printed card. */
function OrderOfDay({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="mx-auto max-w-md text-center">
      {items.map((entry, index) => (
        <motion.li key={index} className="group" {...rowReveal(index)}>
          <time className="font-serif text-lg text-(--inv-accent) italic lining-nums tabular-nums">{entry.time}</time>
          <p className="font-serif mt-1 text-2xl leading-snug break-words">{entry.title}</p>
          <Description text={entry.description} />
          <span aria-hidden className="mx-auto my-4 block h-5 w-px bg-(--inv-accent)/45 group-last:hidden" />
        </motion.li>
      ))}
    </ol>
  );
}

/** Stars joined by one line down the evening. */
function Constellation({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="relative mx-auto max-w-xl">
      <span aria-hidden className="absolute top-3 bottom-3 left-[0.3125rem] w-px bg-(--inv-accent)/35" />
      {items.map((entry, index) => (
        <motion.li key={index} className="relative pb-4 pl-8 last:pb-0" {...rowReveal(index)}>
          <span
            aria-hidden
            className="absolute top-6 left-0 size-[11px] rounded-full bg-(--inv-accent) shadow-[0_0_14px_3px_var(--inv-accent)]"
          />
          <div className="rounded-2xl border border-(--inv-line) bg-(--inv-card)/70 px-5 py-4">
            <time className="text-2xl font-extralight text-(--inv-accent) tabular-nums">{entry.time}</time>
            <p className="mt-1 text-lg leading-snug break-words">{entry.title}</p>
            <Description text={entry.description} />
          </div>
        </motion.li>
      ))}
    </ol>
  );
}

/** Rows in one traditional double frame, each hour on a blue block. */
function Framed({ items }: { items: ScheduleItem[] }) {
  return (
    <div className="mx-auto max-w-xl border-2 border-(--inv-accent) bg-(--inv-card) p-1.5">
      <ol className="divide-y divide-(--inv-accent)/35 border border-(--inv-accent)/60">
        {items.map((entry, index) => (
          <motion.li key={index} className="grid grid-cols-[5rem_1fr]" {...rowReveal(index)}>
            <time className="font-serif flex items-center justify-center bg-(--inv-accent) text-xl text-(--inv-on-accent) lining-nums tabular-nums">
              {entry.time}
            </time>
            <div className="min-w-0 px-4 py-4">
              <p className="font-serif text-xl leading-snug font-semibold break-words">{entry.title}</p>
              <Description text={entry.description} />
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
