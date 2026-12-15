"use client";

import { AnimatePresence, motion } from "framer-motion";
import { startTransition, useEffect, useState } from "react";
import type { CategoryId, InvitationLayout } from "@/types/invitation";
import { isBirthdayLayout, isHaircutLayout, isHousewarmingLayout, isWeddingLayout } from "@/lib/theme";
import { HaircutCountdown } from "./haircut/HaircutCountdown";
import { HousewarmingCountdown } from "./housewarming/HousewarmingCountdown";
import { BirthdayCountdown } from "./birthday/BirthdayCountdown";
import { NewYearCountdown } from "./new-year/NewYearCountdown";
import { RevealSection, SectionHeading } from "./primitives";
import { WeddingCountdown } from "./wedding/WeddingCountdown";

const COUNTDOWN_TITLE: Record<CategoryId, string> = {
  wedding: "Хуримын өдөр хүртэл",
  "new-year": "Үдэшлэг эхлэхэд",
  birthday: "Баярт өдөр хүртэл",
  haircut: "Үсний найр хүртэл",
  housewarming: "Байрны найр хүртэл",
};

/**
 * Current time, set only after mount. Reading the clock during render would
 * block prerendering under Cache Components and cause hydration mismatches,
 * so the first render uses a stable placeholder (null).
 */
function useNow(intervalMs = 1000): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => startTransition(() => setNow(Date.now()));
    tick();
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

function splitDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3_600),
    minutes: Math.floor((total % 3_600) / 60),
    seconds: total % 60,
  };
}

function Unit({ value, label, digitFont }: { value: number | null; label: string; digitFont: string }) {
  const display = value === null ? "––" : String(value).padStart(2, "0");
  return (
    <div className="flex flex-col items-center rounded-2xl border border-(--inv-line) bg-(--inv-card) px-2 py-4 sm:px-4 sm:py-6">
      <span className={`${digitFont} relative h-[1.15em] overflow-hidden text-[clamp(1.75rem,7vw,3rem)] leading-none font-semibold tabular-nums text-(--inv-fg)`}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={display}
            className="block"
            initial={{ y: "-70%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "70%", opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {display}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="mt-2 text-xs tracking-[0.15em] text-(--inv-fg-2) uppercase">{label}</span>
    </div>
  );
}

export function Countdown({
  categoryId,
  eventTimestamp,
  headingFont,
  layout,
}: {
  layout?: InvitationLayout;
  categoryId: CategoryId;
  eventTimestamp: number;
  headingFont: string;
}) {
  const now = useNow();
  const remaining = now === null ? null : eventTimestamp - now;
  const isPast = remaining !== null && remaining <= 0;
  const parts = remaining === null ? null : splitDuration(remaining);
  // Serif fonts use old-style figures; keep the timer crisp with sans unless the template is "display".
  const digitFont = headingFont === "font-display" ? "font-display" : "font-sans";

  return (
    <RevealSection aria-labelledby="countdown-title">
      <SectionHeading id="countdown-title" eyebrow="Цаг тоолуур" title={COUNTDOWN_TITLE[categoryId]} />
      {isPast ? (
        <p className="text-center text-lg text-(--inv-fg-2)">Баярт өдөр болж өнгөрлөө. Хүрэлцэн ирсэн та бүхэнд баярлалаа!</p>
      ) : layout && isWeddingLayout(layout) ? (
        <WeddingCountdown layout={layout} parts={parts} />
      ) : layout && isBirthdayLayout(layout) ? (
        <BirthdayCountdown layout={layout} parts={parts} />
      ) : layout && isHaircutLayout(layout) ? (
        <HaircutCountdown layout={layout} parts={parts} />
      ) : layout && isHousewarmingLayout(layout) ? (
        <HousewarmingCountdown layout={layout} parts={parts} />
      ) : layout ? (
        <NewYearCountdown layout={layout} parts={parts} />
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:gap-4" role="timer" aria-live="off">
          <Unit value={parts?.days ?? null} label="Өдөр" digitFont={digitFont} />
          <Unit value={parts?.hours ?? null} label="Цаг" digitFont={digitFont} />
          <Unit value={parts?.minutes ?? null} label="Минут" digitFont={digitFont} />
          <Unit value={parts?.seconds ?? null} label="Секунд" digitFont={digitFont} />
        </div>
      )}
    </RevealSection>
  );
}
