"use client";

import { motion } from "framer-motion";
import { formatDotDate, formatLongDate, getEventDateParts } from "@/lib/date";
import type { HousewarmingLayout, InvitationPhoto, TemplateOf } from "@/types/invitation";
import { CoverPlaceholder } from "../CoverControls";
import { CoverPhoto } from "../CoverPhoto";
import { FitName, heroItem } from "../primitives";
import { ApartmentBlock, Flame, KeyEmblem } from "./Art";

type Template = TemplateOf<"housewarming">;
type Props = { template: Template; cover?: InvitationPhoto };

const coverAlt = ({ sampleData }: Template) => `${sampleData.family}, шинэ гэрийн зураг`;

/** Headline block of the three housewarming designs. */
export function HousewarmingHero({ layout, ...props }: Props & { layout: HousewarmingLayout }) {
  switch (layout) {
    case "keys":
      return <Keys {...props} />;
    case "window":
      return <Window {...props} />;
    case "hearth":
      return <Hearth {...props} />;
  }
}

/** A tall doorway in thin gold, the key to the new home above the name. */
function Keys({ template, cover }: Props) {
  const { eyebrow, family, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);

  return (
    <motion.div variants={heroItem} className="mx-auto w-full max-w-sm rounded-t-[50%_9rem] rounded-b-[2rem] border border-(--inv-accent)/55 p-2">
      <div className="rounded-t-[50%_8.5rem] rounded-b-[1.6rem] border border-(--inv-accent)/25 px-5 pt-12 pb-9 short:pt-6 short:pb-4">
        {cover ? (
          <CoverPhoto photo={cover} alt={coverAlt(template)} shape="arch" />
        ) : (
          <>
            <CoverPlaceholder />
            <KeyEmblem className="mx-auto h-12 w-28 text-(--inv-accent) short:h-8" />
          </>
        )}
        <p className="mx-auto mt-5 max-w-[16rem] text-[11px] font-semibold tracking-[0.3em] text-(--inv-accent) uppercase short:mt-2">{eyebrow}</p>
        <h1 className="font-serif mt-5 text-[clamp(2.5rem,min(12vw,9dvh),4.5rem)] leading-[1.05] font-medium break-words text-(--inv-accent) italic short:mt-2">
          <FitName text={family} glyph={0.6} />
        </h1>
        <div className="mt-5 flex items-center justify-center gap-3">
          <span aria-hidden className="h-px w-8 bg-(--inv-accent)/50" />
          <span className="text-xs font-semibold tracking-[0.35em] uppercase">Байрны найр</span>
          <span aria-hidden className="h-px w-8 bg-(--inv-accent)/50" />
        </div>
        <p className="font-serif mt-7 text-2xl lining-nums short:mt-3">{formatLongDate(date)}</p>
        <p className="mt-1.5 text-xs font-medium tracking-[0.2em] text-(--inv-fg-2) uppercase">
          {date.weekday} · {date.time}
        </p>
      </div>
    </motion.div>
  );
}

/** Cosy and bright: the apartment block at dusk, one window glowing with a heart. */
function Window({ template, cover }: Props) {
  const { eyebrow, family, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);

  return (
    <>
      <motion.p
        variants={heroItem}
        className="inline-block rounded-full bg-(--inv-accent) px-5 py-2 text-xs font-bold tracking-[0.12em] text-(--inv-on-accent) uppercase"
      >
        {eyebrow}
      </motion.p>
      {cover ? (
        <div className="mt-6">
          <CoverPhoto photo={cover} alt={coverAlt(template)} shape="circle" />
        </div>
      ) : (
        <div className="mt-6">
          <CoverPlaceholder />
        </div>
      )}
      <motion.div variants={heroItem}>
        <ApartmentBlock className={`mx-auto h-[clamp(7rem,20dvh,11rem)] w-auto short:h-20 ${cover ? "-mt-2" : ""}`} />
      </motion.div>
      <motion.h1
        variants={heroItem}
        className="font-display mt-4 text-[clamp(2.25rem,min(11vw,9dvh),5rem)] leading-[1.08] font-bold break-words short:mt-1"
      >
        <FitName text={family} glyph={0.72} />
      </motion.h1>
      <motion.p variants={heroItem} className="font-display mt-3 text-lg font-bold text-(--inv-accent)">
        Шинэ гэртээ урьж байна
      </motion.p>
      <motion.div variants={heroItem} className="mx-auto mt-6 w-fit rounded-2xl bg-(--inv-card) px-6 py-3 shadow-md ring-1 ring-(--inv-line) short:mt-3">
        <p className="text-base font-extrabold tabular-nums">
          {formatDotDate(date)} · {date.weekday} · {date.time}
        </p>
      </motion.div>
    </>
  );
}

/** The new hearth lit for the first time, in a ring of warm light. */
function Hearth({ template, cover }: Props) {
  const { eyebrow, family, hosts, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);

  return (
    <>
      <motion.p variants={heroItem} className="mx-auto max-w-[16rem] text-[11px] font-semibold tracking-[0.3em] text-(--inv-accent) uppercase">
        {eyebrow}
      </motion.p>
      {cover ? (
        <div className="mt-6">
          <CoverPhoto photo={cover} alt={coverAlt(template)} shape="circle">
            <span className="absolute -bottom-3 left-1/2 grid size-14 -translate-x-1/2 place-items-center rounded-full bg-(--inv-bg) ring-2 ring-(--inv-accent)/60">
              <Flame className="h-9 w-8" />
            </span>
          </CoverPhoto>
        </div>
      ) : (
        <>
          <div className="mt-6">
            <CoverPlaceholder />
          </div>
          <motion.div variants={heroItem} className="relative mx-auto mt-2 grid size-[clamp(7rem,min(32vw,20dvh),9.5rem)] place-items-center">
            <span aria-hidden className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgb(240_162_59/0.45),transparent_68%)]" />
            <span aria-hidden className="absolute inset-2 rounded-full border border-(--inv-accent)/45" />
            <span aria-hidden className="absolute inset-4 rounded-full border border-dashed border-(--inv-accent)/30" />
            <Flame className="relative h-[55%] w-auto" />
          </motion.div>
        </>
      )}
      <motion.h1
        variants={heroItem}
        className="font-serif mt-7 text-[clamp(2.5rem,min(12vw,9dvh),5rem)] leading-[1.05] font-semibold break-words short:mt-3"
      >
        <FitName text={family} glyph={0.62} />
      </motion.h1>
      <motion.p variants={heroItem} className="font-serif mt-3 text-[1.35rem] text-(--inv-accent) italic">
        Байрны найр
      </motion.p>
      <motion.p variants={heroItem} className="mt-5 text-sm tracking-wide text-(--inv-fg-2) short:mt-2">
        {hosts}
      </motion.p>
      <motion.div variants={heroItem} className="mx-auto mt-6 w-fit border-y border-(--inv-accent)/35 px-6 py-3 short:mt-3">
        <p className="font-serif text-xl lining-nums">{formatLongDate(date)}</p>
        <p className="mt-1 flex items-center justify-center gap-2.5 text-sm text-(--inv-fg-2)">
          {date.weekday}
          <span aria-hidden className="size-1 rotate-45 bg-(--inv-accent)" />
          {date.time}
        </p>
      </motion.div>
    </>
  );
}
