"use client";

import { motion } from "framer-motion";
import type { InvitationLayout, ScheduleItem } from "@/types/invitation";
import { isBirthdayLayout, isHaircutLayout, isHousewarmingLayout, isWeddingLayout } from "@/lib/theme";
import { HaircutSchedule } from "./haircut/HaircutSchedule";
import { HousewarmingSchedule } from "./housewarming/HousewarmingSchedule";
import { BirthdaySchedule } from "./birthday/BirthdaySchedule";
import { NewYearSchedule } from "./new-year/NewYearSchedule";
import { RevealSection, SectionHeading } from "./primitives";
import { WeddingSchedule } from "./wedding/WeddingSchedule";

export function ScheduleSection({
  schedule,
  headingFont,
  onEdit,
  layout,
  title = "Өдрийн хөтөлбөр",
}: {
  layout?: InvitationLayout;
  title?: string;
  schedule: ScheduleItem[];
  headingFont: string;
  onEdit?: () => void;
}) {
  const items = schedule.filter((entry) => entry.time.trim() || entry.title.trim());
  // Guests don't need an empty section; the host still gets a way in.
  if (items.length === 0 && !onEdit) return null;

  return (
    <RevealSection aria-labelledby="schedule-title">
      <SectionHeading
        id="schedule-title"
        eyebrow="Хөтөлбөр"
        title={title}
        onEdit={onEdit}
        editLabel="Хөтөлбөр засах"
      />

      {items.length === 0 ? (
        <p className="text-center text-sm text-(--inv-fg-2)">Хөтөлбөр хоосон байна. Зочид энэ хэсгийг харахгүй.</p>
      ) : layout && isWeddingLayout(layout) ? (
        <WeddingSchedule layout={layout} items={items} />
      ) : layout && isBirthdayLayout(layout) ? (
        <BirthdaySchedule layout={layout} items={items} />
      ) : layout && isHaircutLayout(layout) ? (
        <HaircutSchedule layout={layout} items={items} />
      ) : layout && isHousewarmingLayout(layout) ? (
        <HousewarmingSchedule layout={layout} items={items} />
      ) : layout ? (
        <NewYearSchedule layout={layout} items={items} />
      ) : (
        <ol className="relative mx-auto max-w-xl">
          {items.map((entry, index) => (
            <motion.li
              // Position keys: editing a title must not remount (and re-animate) the row.
              key={index}
              className="relative grid grid-cols-[4rem_1fr] gap-10 pb-8 last:pb-0 sm:grid-cols-[5rem_1fr]"
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.5, delay: index * 0.06 }}
            >
              <time className="pt-0.5 text-right font-sans text-sm font-semibold tabular-nums text-(--inv-accent) sm:text-base">
                {entry.time}
              </time>
              <div className="relative min-w-0">
                <span
                  aria-hidden
                  className="absolute top-1.5 -left-[1.625rem] size-3 rounded-full border-2 border-(--inv-accent) bg-(--inv-bg)"
                />
                <p className={`${headingFont} text-lg leading-snug break-words sm:text-xl`}>{entry.title}</p>
                {entry.description && <p className="mt-1 text-sm break-words text-(--inv-fg-2)">{entry.description}</p>}
              </div>
            </motion.li>
          ))}
        </ol>
      )}
    </RevealSection>
  );
}
