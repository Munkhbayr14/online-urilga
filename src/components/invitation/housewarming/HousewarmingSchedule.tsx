"use client";

import { motion } from "framer-motion";
import type { HousewarmingLayout, ScheduleItem } from "@/types/invitation";
import { rowReveal } from "../layoutShared";
import { Flame } from "./Art";

export function HousewarmingSchedule({ layout, items }: { layout: HousewarmingLayout; items: ScheduleItem[] }) {
  switch (layout) {
    case "keys":
      return <Doorway items={items} />;
    case "window":
      return <Tiles items={items} />;
    case "hearth":
      return <Embers items={items} />;
  }
}

function Description({ text }: { text?: string }) {
  return text ? <p className="mt-1 text-sm break-words text-(--inv-fg-2)">{text}</p> : null;
}

/** Centred, a small gold diamond between each part of the evening. */
function Doorway({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="mx-auto max-w-md text-center">
      {items.map((entry, index) => (
        <motion.li key={index} className="group" {...rowReveal(index)}>
          <time className="text-xs font-semibold tracking-[0.3em] text-(--inv-accent) tabular-nums">{entry.time}</time>
          <p className="font-serif mt-2 text-[1.6rem] leading-snug font-medium break-words italic">{entry.title}</p>
          <Description text={entry.description} />
          <span aria-hidden className="mx-auto my-6 flex items-center justify-center gap-2 group-last:hidden">
            <span className="h-px w-8 bg-(--inv-accent)/45" />
            <span className="size-1.5 rotate-45 bg-(--inv-accent)" />
            <span className="h-px w-8 bg-(--inv-accent)/45" />
          </span>
        </motion.li>
      ))}
    </ol>
  );
}

/** Cards like the block's windows, a lit pane with the time. */
function Tiles({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="mx-auto grid max-w-xl gap-3 sm:grid-cols-2">
      {items.map((entry, index) => (
        <motion.li key={index} className="flex gap-4 rounded-2xl bg-(--inv-card) p-4 shadow-sm ring-1 ring-(--inv-line)" {...rowReveal(index)}>
          <time className="font-display grid h-14 w-16 shrink-0 place-items-center rounded-xl bg-[#F6C066]/45 text-sm font-bold tabular-nums ring-1 ring-(--inv-fg)/15">
            {entry.time}
          </time>
          <div className="min-w-0 self-center">
            <p className="font-display text-base leading-snug font-bold break-words">{entry.title}</p>
            <Description text={entry.description} />
          </div>
        </motion.li>
      ))}
    </ol>
  );
}

/** A line of small flames down the evening. */
function Embers({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="relative mx-auto max-w-xl">
      <span aria-hidden className="absolute top-3 bottom-3 left-[1.15rem] w-px bg-linear-to-b from-(--inv-accent)/60 to-(--inv-accent)/10" />
      {items.map((entry, index) => (
        <motion.li key={index} className="relative pb-8 pl-14 last:pb-0" {...rowReveal(index)}>
          <span aria-hidden className="absolute top-0 left-0 grid size-9 place-items-center rounded-full bg-(--inv-bg) ring-1 ring-(--inv-accent)/50">
            <Flame className="h-5 w-4" />
          </span>
          <time className="text-sm font-semibold tracking-wider text-(--inv-accent) tabular-nums">{entry.time}</time>
          <p className="font-serif mt-1 text-xl leading-snug font-semibold break-words">{entry.title}</p>
          <Description text={entry.description} />
        </motion.li>
      ))}
    </ol>
  );
}
