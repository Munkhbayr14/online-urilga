"use client";

import { motion, type Variants } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { withAlpha } from "@/lib/color";
import { formatDotDate, getEventDateParts } from "@/lib/date";
import { fontClass, isBirthdayLayout, isHaircutLayout, isHousewarmingLayout, isNewYearLayout, isWeddingLayout, motifStyle } from "@/lib/theme";
import type { InvitationPhoto, InvitationTemplate } from "@/types/invitation";
import { BirthdayHero } from "./birthday/BirthdayHero";
import { CoverPlaceholder } from "./CoverControls";
import { CoverPhoto } from "./CoverPhoto";
import { NewYearHero } from "./new-year/NewYearHero";
import { HaircutHero } from "./haircut/HaircutHero";
import { HousewarmingHero } from "./housewarming/HousewarmingHero";
import { EditButton, heroItem as item } from "./primitives";
import { WeddingHero } from "./wedding/WeddingHero";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

/** Category-specific headline block. */
function HeroHeadline({
  template,
  headingFont,
  cover,
}: {
  template: InvitationTemplate;
  headingFont: string;
  cover?: InvitationPhoto;
}) {
  switch (template.categoryId) {
    case "wedding": {
      const { bride, groom, quote } = template.sampleData;
      return (
        <>
          {cover ? <CoverPhoto photo={cover} alt={`${bride}, ${groom} нарын зураг`} shape="arch" /> : <CoverPlaceholder />}
          <motion.h1 variants={item} className={`${headingFont} text-[clamp(2.5rem,min(11vw,12dvh),6.5rem)] leading-[0.95]`}>
            <span className="block">{bride}</span>
            <span className="my-2 block text-[0.55em] italic text-(--inv-accent)">&amp;</span>
            <span className="block">{groom}</span>
          </motion.h1>
          <motion.p
            variants={item}
            className="mx-auto mt-8 max-w-md font-serif text-lg italic leading-relaxed text-balance text-(--inv-fg-2) sm:text-xl"
          >
            “{quote}”
          </motion.p>
        </>
      );
    }
    case "new-year": {
      const { organization, galaTitle, year } = template.sampleData;
      return (
        <>
          <motion.p variants={item} className="text-sm font-medium tracking-[0.2em] text-(--inv-fg-2) uppercase">
            {organization}
          </motion.p>
          <motion.h1
            variants={item}
            className={`${headingFont} mt-4 text-[clamp(2.2rem,min(9vw,11dvh),5.5rem)] leading-[1.02] text-balance`}
          >
            {galaTitle}
          </motion.h1>
          <motion.p
            variants={item}
            aria-label={`${year} он`}
            className="font-display mt-4 bg-linear-to-b from-(--inv-accent) to-(--inv-accent)/30 bg-clip-text text-[clamp(3.5rem,min(20vw,22dvh),11rem)] leading-none font-bold tracking-tight text-transparent"
          >
            {year}
          </motion.p>
        </>
      );
    }
    case "birthday": {
      const { celebrant, age, celebrationTitle } = template.sampleData;
      return (
        <>
          {cover ? (
            <CoverPhoto photo={cover} alt={`${celebrant}-ийн зураг`} shape="circle">
              <span className="font-display absolute -right-1 bottom-1 grid size-[clamp(3.25rem,13vw,4.5rem)] place-items-center rounded-full bg-(--inv-accent) text-[clamp(1.25rem,5vw,1.75rem)] font-bold text-(--inv-on-accent) shadow-lg ring-4 ring-(--inv-bg)">
                {age}
              </span>
            </CoverPhoto>
          ) : (
            <motion.div
              variants={item}
              className="mx-auto grid size-[clamp(6rem,min(28vw,24dvh),10rem)] place-items-center rounded-full border-2 border-(--inv-accent) bg-(--inv-accent)/10"
            >
              <span className="font-display text-[clamp(2.5rem,min(13vw,11dvh),5rem)] leading-none font-bold text-(--inv-accent)">
                {age}
              </span>
            </motion.div>
          )}
          <motion.h1
            variants={item}
            className={`${headingFont} mt-8 text-[clamp(2.3rem,min(10vw,11dvh),5.75rem)] leading-[1.02] text-balance`}
          >
            {celebrant}
          </motion.h1>
          <motion.p variants={item} className="mt-3 text-lg text-(--inv-fg-2) sm:text-xl">
            {celebrationTitle}
          </motion.p>
        </>
      );
    }
    case "haircut": {
      const { childName, childAge, father, mother } = template.sampleData;
      return (
        <>
          {cover ? <CoverPhoto photo={cover} alt={`${childName}-ийн зураг`} shape="circle" /> : <CoverPlaceholder />}
          <motion.span
            variants={item}
            className="inline-flex rounded-full border border-(--inv-accent)/50 px-4 py-1 text-sm font-medium text-(--inv-accent)"
          >
            {childAge}
          </motion.span>
          <motion.h1
            variants={item}
            className={`${headingFont} mt-6 text-[clamp(2.5rem,min(12vw,12dvh),6.5rem)] leading-[1] text-balance`}
          >
            {childName}
          </motion.h1>
          <motion.p variants={item} className="mt-3 text-lg text-(--inv-fg-2) sm:text-xl">
            Үсний найр
          </motion.p>
          <motion.p variants={item} className="mt-6 text-sm tracking-wide text-(--inv-fg-2)">
            Аав <span className="font-semibold text-(--inv-fg)">{father}</span>
            <span className="mx-2 text-(--inv-accent)">·</span>
            Ээж <span className="font-semibold text-(--inv-fg)">{mother}</span>
          </motion.p>
        </>
      );
    }
    case "housewarming": {
      const { family } = template.sampleData;
      return (
        <>
          {cover ? <CoverPhoto photo={cover} alt={`${family}, шинэ гэрийн зураг`} shape="arch" /> : <CoverPlaceholder />}
          <motion.h1 variants={item} className={`${headingFont} text-[clamp(2.5rem,min(12vw,12dvh),6.5rem)] leading-[1] text-balance`}>
            {family}
          </motion.h1>
          <motion.p variants={item} className="mt-3 text-lg text-(--inv-fg-2) sm:text-xl">
            Байрны найр
          </motion.p>
        </>
      );
    }
  }
}

export function Hero({
  template,
  cover,
  onEdit,
}: {
  template: InvitationTemplate;
  cover?: InvitationPhoto;
  onEdit?: () => void;
}) {
  const { theme, sampleData } = template;
  const date = getEventDateParts(sampleData.eventDate);
  const headingFont = fontClass[theme.fontFamily];
  const { layout } = theme;

  return (
    <section
      aria-label="Урилга"
      className="relative isolate flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 pt-24 pb-[calc(var(--dock-h-full,var(--dock-h,0px))+4.5rem)] text-center short:pt-16 short:pb-[calc(var(--dock-h-full,var(--dock-h,0px))+2.5rem)]"
    >
      {/* Background layers */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20"
        style={{
          background: `radial-gradient(70% 55% at 50% 40%, ${withAlpha(theme.accentColor, 0.16)}, transparent 70%), linear-gradient(180deg, ${theme.bgPrimary} 0%, ${theme.bgSecondary} 100%)`,
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.12] [mask-image:radial-gradient(75%_65%_at_50%_45%,black,transparent)]"
        style={motifStyle(theme.motif, theme.accentColor)}
      />
      {/* Decorative double frame */}
      {!layout && (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-4 -z-10 rounded-[28px] border border-(--inv-accent)/25 sm:inset-8" />
          <div aria-hidden className="pointer-events-none absolute inset-6 -z-10 rounded-[22px] border border-(--inv-accent)/10 sm:inset-10" />
        </>
      )}

      <motion.div variants={container} initial="hidden" animate="show" className="relative w-full max-w-3xl">
        {layout && template.categoryId === "new-year" && isNewYearLayout(layout) ? (
          <NewYearHero template={template} layout={layout} />
        ) : layout && template.categoryId === "wedding" && isWeddingLayout(layout) ? (
          <WeddingHero template={template} layout={layout} cover={cover} />
        ) : layout && template.categoryId === "birthday" && isBirthdayLayout(layout) ? (
          <BirthdayHero template={template} layout={layout} cover={cover} />
        ) : layout && template.categoryId === "haircut" && isHaircutLayout(layout) ? (
          <HaircutHero template={template} layout={layout} cover={cover} />
        ) : layout && template.categoryId === "housewarming" && isHousewarmingLayout(layout) ? (
          <HousewarmingHero template={template} layout={layout} cover={cover} />
        ) : (
          <>
            <motion.p variants={item} className="mb-6 text-[11px] font-semibold tracking-[0.32em] text-(--inv-accent) uppercase sm:text-xs">
              {sampleData.eyebrow}
            </motion.p>

            <HeroHeadline template={template} headingFont={headingFont} cover={cover} />
          </>
        )}

        {/* Most layouts print the date themselves. */}
        {(!layout || layout === "midnight") && (
          <motion.div
            variants={item}
            className="mx-auto mt-10 inline-flex items-center gap-2 rounded-full bg-(--inv-accent)/10 px-5 py-3 text-sm tracking-[0.06em] whitespace-nowrap text-(--inv-fg) min-[400px]:gap-3 min-[400px]:tracking-[0.12em] sm:gap-4 sm:text-base short:mt-6"
          >
            <span>{formatDotDate(date)}</span>
            <span aria-hidden className="size-1 rotate-45 bg-(--inv-accent)" />
            <span>{date.weekday}</span>
            <span aria-hidden className="size-1 rotate-45 bg-(--inv-accent)" />
            <span>{date.time}</span>
          </motion.div>
        )}

        {onEdit && (
          <motion.div variants={item} className="mt-6 short:hidden">
            <EditButton onClick={onEdit} label="Урилгаа засах" className="bg-(--inv-bg)/60 backdrop-blur-sm" />
          </motion.div>
        )}
      </motion.div>

      <motion.a
        href="#invitation-message"
        aria-label="Доош гүйлгэх"
        className="absolute bottom-[calc(var(--dock-h,0px)+1rem)] left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-[11px] tracking-[0.2em] text-(--inv-fg-2) uppercase"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
      >
        <span className="hidden sm:inline">Доош гүйлгэнэ үү</span>
        <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
          <ChevronDown className="size-5" aria-hidden />
        </motion.span>
      </motion.a>
    </section>
  );
}
