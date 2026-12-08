"use client";

import { motion } from "framer-motion";
import type { HaircutLayout, ScheduleItem } from "@/types/invitation";
import { rowReveal } from "../layoutShared";
import { Knot } from "./Knot";

export function HaircutSchedule({ layout, items }: { layout: HaircutLayout; items: ScheduleItem[] }) {
  switch (layout) {
    case "heritage":
      return <Knotted items={items} />;
    case "party":
      return <Stripes items={items} />;
    case "steppe":
      return <Trail items={items} />;
  }
}

function Description({ text }: { text?: string }) {
  return text ? <p className="mt-1 text-sm break-words text-(--inv-fg-2)">{text}</p> : null;
}

/** The rite step by step, an өлзий knot between each. */
function Knotted({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="mx-auto max-w-md text-center">
      {items.map((entry, index) => (
        <motion.li key={index} className="group" {...rowReveal(index)}>
          <time className="font-serif text-2xl text-(--inv-accent) lining-nums tabular-nums">{entry.time}</time>
          <p className="font-serif mt-1 text-2xl leading-snug font-semibold break-words">{entry.title}</p>
          <Description text={entry.description} />
          <Knot className="mx-auto my-5 size-7 text-(--inv-accent) group-last:hidden" />
        </motion.li>
      ))}
    </ol>
  );
}

const STRIPES = ["#E9813A", "#5BBFA4", "#E58AA0", "#7DA2DE"];

/** Bright cards with a coloured edge. */
function Stripes({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="mx-auto max-w-xl space-y-3">
      {items.map((entry, index) => (
        <motion.li key={index} className="flex overflow-hidden rounded-3xl bg-(--inv-card) shadow-md" {...rowReveal(index)}>
          <span aria-hidden className="w-3 shrink-0" style={{ background: STRIPES[index % STRIPES.length] }} />
          <div className="min-w-0 px-5 py-4">
            <time className="font-display text-sm font-bold tabular-nums">{entry.time}</time>
            <p className="mt-1 text-lg leading-snug font-extrabold break-words">{entry.title}</p>
            <Description text={entry.description} />
          </div>
        </motion.li>
      ))}
    </ol>
  );
}

/** A dashed trail across the steppe, one stop per item. */
function Trail({ items }: { items: ScheduleItem[] }) {
  return (
    <ol className="relative mx-auto max-w-xl">
      <span aria-hidden className="absolute top-3 bottom-3 left-[0.4375rem] border-l-2 border-dashed border-(--inv-accent)/60" />
      {items.map((entry, index) => (
        <motion.li key={index} className="relative pb-7 pl-9 last:pb-0" {...rowReveal(index)}>
          <span aria-hidden className="absolute top-1 left-0 size-4 rounded-full border-4 border-(--inv-accent) bg-(--inv-bg)" />
          <time className="inline-block rounded-md bg-(--inv-accent) px-2 py-0.5 text-sm font-bold text-(--inv-on-accent) tabular-nums">
            {entry.time}
          </time>
          <p className="mt-2 text-lg leading-snug font-bold break-words">{entry.title}</p>
          <Description text={entry.description} />
        </motion.li>
      ))}
    </ol>
  );
}
