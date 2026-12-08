"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { NewYearLayout } from "@/types/invitation";
import { COUNTDOWN_UNITS, showUnit, type Duration } from "../layoutShared";

export function NewYearCountdown({ layout, parts }: { layout: NewYearLayout; parts: Duration | null }) {
  switch (layout) {
    case "midnight":
      return <Flip parts={parts} />;
    case "ticket":
      return <Stub parts={parts} />;
    case "editorial":
      return <DaysLeft parts={parts} />;
  }
}

/** Split-flap board, like a clock counting down to midnight. */
function Flip({ parts }: { parts: Duration | null }) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-4" role="timer" aria-live="off">
      {COUNTDOWN_UNITS.map(({ key, label }) => {
        const value = showUnit(parts?.[key]);
        return (
          <div key={key} className="text-center">
            <div className="relative grid h-[clamp(5rem,22vw,8rem)] place-items-center overflow-hidden rounded-xl border border-(--inv-accent)/30 bg-(--inv-card) shadow-[0_16px_32px_-18px_var(--inv-accent)] [perspective:300px]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={value}
                  className="font-display text-[clamp(1.6rem,8vw,3.25rem)] leading-none font-bold text-(--inv-accent) tabular-nums"
                  initial={{ rotateX: -90, opacity: 0 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  exit={{ rotateX: 90, opacity: 0 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                >
                  {value}
                </motion.span>
              </AnimatePresence>
              {/* The hinge between the two flaps */}
              <span aria-hidden className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-(--inv-bg)/80" />
            </div>
            <p className="mt-3 text-[11px] tracking-[0.15em] text-(--inv-fg-2) uppercase">{label}</p>
          </div>
        );
      })}
    </div>
  );
}

/** One printed strip with perforations between the units. */
function Stub({ parts }: { parts: Duration | null }) {
  return (
    <div className="rounded-2xl border border-(--inv-accent)/45 p-1.5" role="timer" aria-live="off">
      <div className="grid grid-cols-4 divide-x divide-dashed divide-(--inv-accent)/45 rounded-xl bg-(--inv-card) py-5">
        {COUNTDOWN_UNITS.map(({ key, label }) => (
          <div key={key} className="text-center">
            <p className="font-serif text-[clamp(2.25rem,10vw,3.75rem)] leading-none lining-nums tabular-nums">{showUnit(parts?.[key])}</p>
            <p className="mt-2 text-[10px] tracking-[0.18em] text-(--inv-fg-2) uppercase sm:text-[11px]">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The days in giant figures, the rest as one quiet line. */
function DaysLeft({ parts }: { parts: Duration | null }) {
  // On the last day the hours take the big slot.
  const lastDay = parts?.days === 0;
  return (
    <div className="mx-auto max-w-xl border-y border-(--inv-fg) py-6" role="timer" aria-live="off">
      <p className="flex items-baseline justify-center gap-3">
        <span className="text-[clamp(5rem,30vw,10rem)] leading-none font-extrabold tracking-[-0.05em] text-(--inv-accent) tabular-nums">
          {showUnit(lastDay ? parts?.hours : parts?.days)}
        </span>
        <span className="text-lg font-semibold">{lastDay ? "цаг үлдлээ" : "хоног үлдлээ"}</span>
      </p>
      <p className="mt-4 flex justify-center gap-4 text-sm text-(--inv-fg-2) tabular-nums">
        {!lastDay && <span>{showUnit(parts?.hours)} цаг</span>}
        <span>{showUnit(parts?.minutes)} минут</span>
        <span>{showUnit(parts?.seconds)} секунд</span>
      </p>
    </div>
  );
}
