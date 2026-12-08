"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { formatDotDate, formatLongDate, getEventDateParts } from "@/lib/date";
import type { BirthdayLayout, InvitationPhoto, TemplateOf } from "@/types/invitation";
import { CoverActions, CoverPlaceholder } from "../CoverControls";
import { CoverPhoto } from "../CoverPhoto";
import { FitName, heroItem, Ornament } from "../primitives";

type Template = TemplateOf<"birthday">;
type Props = { template: Template; cover?: InvitationPhoto };

const coverAlt = ({ sampleData }: Template) => `${sampleData.celebrant}-ийн зураг`;

/** Headline block of the three birthday designs: the age is always the star. */
export function BirthdayHero({ layout, ...props }: Props & { layout: BirthdayLayout }) {
  switch (layout) {
    case "candle":
      return <Candle {...props} />;
    case "neon":
      return <Neon {...props} />;
    case "jubilee":
      return <Jubilee {...props} />;
  }
}

const FLAG_COLORS = ["#F4A3A3", "#F7C873", "#9FD3C7", "#B9B4E8"];

function Bunting() {
  return (
    <div aria-hidden className="mx-auto flex max-w-sm justify-center border-t-2 border-(--inv-fg-2)/30 short:hidden">
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className="mx-1 h-7 w-6 [clip-path:polygon(0_0,100%_0,50%_100%)]"
          style={{ background: FLAG_COLORS[i % FLAG_COLORS.length], marginTop: `${(4 - Math.abs(4 - i)) * 3}px` }}
        />
      ))}
    </div>
  );
}

/** The age as a birthday-cake number with a lit candle on top. */
function Candle({ template, cover }: Props) {
  const { eyebrow, celebrant, age, celebrationTitle, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);

  return (
    <>
      <motion.div variants={heroItem}>
        <Bunting />
      </motion.div>
      <motion.p variants={heroItem} className="mt-8 text-[11px] font-semibold tracking-[0.3em] text-(--inv-accent) uppercase short:mt-0">
        {eyebrow}
      </motion.p>
      {cover ? (
        <div className="mt-6">
          <CoverPhoto photo={cover} alt={coverAlt(template)} shape="circle" />
        </div>
      ) : (
        <CoverPlaceholder />
      )}
      <motion.div variants={heroItem} className={`relative mx-auto w-fit ${cover ? "mt-2" : "mt-6 short:mt-2"}`}>
        {/* Candle */}
        <div aria-hidden className="mx-auto flex flex-col items-center">
          <span className="h-6 w-4 origin-bottom rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-linear-to-t from-[#FF8A3D] to-[#FFE27A] shadow-[0_0_22px_8px_rgb(255_190_80/0.45)] motion-safe:animate-[flame-flicker_1.4s_ease-in-out_infinite]" />
          <span className={`${cover ? "h-5" : "h-10"} w-3 rounded-t-sm bg-[repeating-linear-gradient(45deg,var(--inv-accent)_0_5px,#fff_5px_10px)] short:h-5`} />
        </div>
        <p
          aria-label={`${age} нас`}
          className={`font-display ${cover ? "text-[clamp(4rem,min(24vw,12dvh),7rem)]" : "text-[clamp(5rem,min(38vw,20dvh),11rem)]"} leading-[0.9] font-extrabold text-(--inv-accent) [text-shadow:0.04em_0.05em_0_color-mix(in_srgb,var(--inv-accent)_28%,transparent)]`}
        >
          {age}
        </p>
      </motion.div>
      <motion.h1 variants={heroItem} className="font-display mt-5 text-[clamp(2rem,min(9vw,8dvh),4rem)] leading-tight text-balance break-words short:mt-2">
        <FitName text={celebrant} glyph={0.88} />
      </motion.h1>
      <motion.p variants={heroItem} className="mt-2 text-lg text-(--inv-fg-2)">
        {celebrationTitle}
      </motion.p>
      <motion.p
        variants={heroItem}
        className="mt-6 inline-flex flex-wrap justify-center gap-x-3 rounded-full bg-(--inv-card) px-6 py-3 text-sm font-semibold shadow-md short:mt-3"
      >
        <span>{formatDotDate(date)}</span>
        <span className="text-(--inv-accent)">{date.weekday}</span>
        <span>{date.time}</span>
      </motion.p>
    </>
  );
}

/** A neon sign on a club wall. */
function Neon({ template, cover }: Props) {
  const { eyebrow, celebrant, age, celebrationTitle, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);
  const glow = "0 0 0.06em #fff, 0 0 0.18em var(--inv-accent), 0 0 0.45em var(--inv-accent), 0 0 0.9em var(--inv-accent)";

  return (
    <>
      <motion.p variants={heroItem} className="text-xs font-semibold tracking-[0.35em] text-[#4FE3FF] uppercase [text-shadow:0_0_0.8em_#4FE3FF]">
        {eyebrow}
      </motion.p>
      {cover ? (
        <motion.div
          variants={heroItem}
          className="relative mx-auto mt-6 h-[clamp(9rem,24dvh,16rem)] w-full max-w-xs overflow-hidden rounded-3xl border-2 border-[#4FE3FF] shadow-[0_0_24px_#4FE3FF66]"
        >
          <Image src={cover.url} alt={coverAlt(template)} fill unoptimized priority sizes="20rem" className="object-cover" />
          <CoverActions className="absolute right-2 bottom-2 z-10" />
        </motion.div>
      ) : (
        <CoverPlaceholder />
      )}
      <motion.div variants={heroItem} className="mt-4 short:mt-1">
        {/* Glass tube: pale core, coloured halo */}
        <p
          aria-label={`${age} нас`}
          className={`font-display leading-none font-bold text-[color-mix(in_srgb,var(--inv-accent)_18%,white)] motion-safe:animate-[neon-flicker_5s_linear_infinite] ${
            cover ? "text-[clamp(4.5rem,min(30vw,15dvh),9rem)]" : "text-[clamp(7rem,min(48vw,28dvh),15rem)]"
          }`}
          style={{ textShadow: glow }}
        >
          {age}
        </p>
      </motion.div>
      <motion.h1 variants={heroItem} className="font-display mt-5 text-[clamp(1.9rem,min(8.5vw,8dvh),4.25rem)] leading-tight font-bold text-balance break-words short:mt-2">
        <FitName text={celebrant} glyph={0.9} />
      </motion.h1>
      <motion.p variants={heroItem} className="mt-2 text-base tracking-[0.18em] text-(--inv-fg-2) uppercase">
        {celebrationTitle}
      </motion.p>
      <motion.p
        variants={heroItem}
        className="font-display mt-7 inline-flex flex-wrap justify-center gap-x-4 gap-y-1 rounded-xl border-2 border-(--inv-accent) px-5 py-3 text-sm shadow-[0_0_20px_var(--inv-accent),inset_0_0_14px_color-mix(in_srgb,var(--inv-accent)_50%,transparent)] short:mt-3"
      >
        <span>{formatDotDate(date)}</span>
        <span className="text-[#FFE14F]">{date.time}</span>
      </motion.p>
    </>
  );
}

/** A jubilee medallion: dignified, large and easy to read. */
function Jubilee({ template, cover }: Props) {
  const { eyebrow, celebrant, age, celebrationTitle, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);

  return (
    <>
      <motion.p variants={heroItem} className="text-sm font-semibold tracking-[0.24em] text-(--inv-accent) uppercase">
        {eyebrow}
      </motion.p>
      {cover ? (
        <div className="mt-6">
          <CoverPhoto photo={cover} alt={coverAlt(template)} shape="circle" />
        </div>
      ) : (
        <CoverPlaceholder />
      )}
      <motion.div
        variants={heroItem}
        className={`mx-auto grid place-items-center rounded-full border-2 border-[#B8893A] p-2 short:mt-2 ${
          cover ? "mt-0 size-[clamp(6rem,min(32vw,16dvh),9rem)]" : "mt-7 size-[clamp(9rem,min(58vw,30dvh),15rem)]"
        }`}
      >
        <div className="grid size-full place-items-center rounded-full border border-[#B8893A] bg-(--inv-accent) text-[#FBE9C0]">
          <div>
            <p className={`font-serif leading-[0.9] font-semibold lining-nums ${cover ? "text-5xl" : "text-[clamp(3.75rem,min(24vw,13dvh),7rem)]"}`}>
              {age}
            </p>
            <p className="text-xs tracking-[0.35em] uppercase">нас</p>
          </div>
        </div>
      </motion.div>
      <motion.h1 variants={heroItem} className="font-serif mt-6 text-[clamp(3rem,min(14vw,10dvh),5.5rem)] leading-none font-semibold break-words short:mt-2">
        <FitName text={celebrant} glyph={0.58} />
      </motion.h1>
      <motion.p variants={heroItem} className="font-serif mt-3 text-2xl text-(--inv-fg-2)">
        {celebrationTitle}
      </motion.p>
      <motion.div variants={heroItem} className="mt-6 short:mt-3">
        <Ornament />
        <p className="font-serif mt-4 text-2xl lining-nums">{formatLongDate(date)}</p>
        <p className="mt-1 text-base text-(--inv-fg-2)">
          {date.weekday} · {date.time}
        </p>
      </motion.div>
    </>
  );
}
