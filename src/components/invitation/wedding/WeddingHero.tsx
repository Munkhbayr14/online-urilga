"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { formatDotDate, formatLongDate, getEventDateParts } from "@/lib/date";
import { motifStyle } from "@/lib/theme";
import type { InvitationPhoto, MotifKey, TemplateOf, WeddingLayout } from "@/types/invitation";
import { CoverActions, CoverPlaceholder } from "../CoverControls";
import { CoverPhoto } from "../CoverPhoto";
import { FitName, heroItem, Ornament } from "../primitives";

type Template = TemplateOf<"wedding">;
type Props = { template: Template; cover?: InvitationPhoto };

const coverAlt = ({ sampleData }: Template) => `${sampleData.bride}, ${sampleData.groom} нарын зураг`;

/** Headline block of the three wedding designs. */
export function WeddingHero({ layout, ...props }: Props & { layout: WeddingLayout }) {
  switch (layout) {
    case "classic":
      return <Classic {...props} />;
    case "starlit":
      return <Starlit {...props} />;
    case "hadag":
      return <Hadag {...props} />;
  }
}

/** A letterpress invitation card under an arch. */
function Classic({ template, cover }: Props) {
  const { eyebrow, bride, groom, quote, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);

  return (
    <motion.div
      variants={heroItem}
      className="mx-auto w-full max-w-sm rounded-t-[12rem] rounded-b-[2.5rem] bg-(--inv-card) p-2.5 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)]"
    >
      <div className="rounded-t-[11.4rem] rounded-b-[2rem] border-[0.5px] border-(--inv-accent)/30 px-5 pt-14 pb-8 short:pt-8 short:pb-4">
        {cover ? <CoverPhoto photo={cover} alt={coverAlt(template)} shape="arch" /> : <CoverPlaceholder />}
        <p className="mx-auto max-w-[16rem] text-[11px] font-semibold tracking-[0.28em] text-(--inv-accent) uppercase">{eyebrow}</p>
        <h1 className="font-serif mt-6 text-[clamp(2.75rem,min(13vw,9dvh),4.5rem)] leading-[0.95] break-words short:mt-3">
          <FitName text={bride} glyph={0.56} />
          <span className="my-1 block text-[0.6em] text-(--inv-accent) italic">&amp;</span>
          <FitName text={groom} glyph={0.56} />
        </h1>
        <p className="font-serif mx-auto mt-5 max-w-xs text-lg leading-snug text-balance text-(--inv-fg-2) italic short:mt-3">
          “{quote}”
        </p>

        {/* Classic date lock-up: weekday | day | time */}
        <div className="font-serif mt-7 grid grid-cols-[1fr_auto_1fr] items-center gap-4 lining-nums short:mt-4">
          <span className="text-base">{date.weekday}</span>
          <span className="text-5xl leading-none text-(--inv-accent)">{date.day}</span>
          <span className="text-base lining-nums tabular-nums">{date.time}</span>
        </div>
        <p className="font-serif mt-3 text-sm tracking-[0.2em] text-(--inv-fg-2) uppercase lining-nums">
          {date.year} оны {date.month}-р сар
        </p>
      </div>
    </motion.div>
  );
}

/** Modern: the photo melts into the night, thin wide capitals over it. */
function Starlit({ template, cover }: Props) {
  const { eyebrow, bride, groom, quote, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);
  const name = "block text-[clamp(2.4rem,min(12vw,10dvh),5.5rem)] leading-[1.05] font-extralight tracking-[0.08em] uppercase break-words";

  return (
    <>
      {cover ? (
        // Edge to edge across the screen, from its very top. The whole photo stays in view over a
        // blurred copy of itself that fills the sides, and melts into the night below.
        <motion.div
          variants={heroItem}
          className="relative -mt-24 mb-2 ml-[calc(50%-(100vw-var(--editor-w,0px))/2)] w-[calc(100vw-var(--editor-w,0px))] short:-mt-16"
        >
          <div className="relative h-[calc(clamp(14rem,52dvh,38rem)+6rem)] overflow-hidden [mask-image:linear-gradient(180deg,black_82%,transparent)]">
            <Image src={cover.url} alt="" aria-hidden fill unoptimized sizes="100vw" className="scale-110 object-cover opacity-60 blur-2xl" />
            <Image src={cover.url} alt={coverAlt(template)} fill unoptimized priority sizes="100vw" className="object-contain object-top" />
          </div>
          <CoverActions className="absolute right-4 bottom-[30%] z-10 sm:right-8" />
        </motion.div>
      ) : (
        <CoverPlaceholder />
      )}
      <motion.p
        variants={heroItem}
        className={`relative text-[11px] font-semibold tracking-[0.4em] text-(--inv-accent) uppercase ${cover ? "-mt-10" : ""}`}
      >
        {eyebrow}
      </motion.p>
      <motion.h1 variants={heroItem} className="relative mt-6 short:mt-3">
        <span className={name}>
          <FitName text={bride} glyph={0.8} />
        </span>
        <span className="my-3 flex items-center justify-center gap-4 text-xl text-(--inv-accent) short:my-1">
          <span aria-hidden className="h-px w-16 bg-linear-to-r from-transparent to-(--inv-accent)" />
          &amp;
          <span aria-hidden className="h-px w-16 bg-linear-to-l from-transparent to-(--inv-accent)" />
        </span>
        <span className={name}>
          <FitName text={groom} glyph={0.8} />
        </span>
      </motion.h1>
      <motion.p variants={heroItem} className="mx-auto mt-6 max-w-sm text-sm leading-relaxed font-light text-balance text-(--inv-fg-2) short:mt-3">
        {quote}
      </motion.p>
      <motion.div variants={heroItem} className="mt-8 short:mt-4">
        <p aria-label={formatDotDate(date)} className="flex items-center justify-center text-3xl font-extralight tabular-nums">
          {formatDotDate(date)
            .split(".")
            .reverse()
            .map((part, i) => (
              <span key={i} aria-hidden className="px-3">
                {part}
              </span>
            ))}
        </p>
        <p className="mt-3 text-xs tracking-[0.3em] text-(--inv-fg-2) uppercase">
          {date.weekday} · {date.time}
        </p>
      </motion.div>
    </>
  );
}

/** A band of хаан хатан хээ, used at the head and foot of the traditional frame. */
function OrnamentBand({ motif }: { motif: MotifKey }) {
  return <div aria-hidden className="h-[50px] bg-(--inv-accent) opacity-90 short:hidden" style={motifStyle(motif, "#FFFFFF")} />;
}

/** Traditional: a hadag-blue frame, the couple joined by their хээ. */
function Hadag({ template, cover }: Props) {
  const { eyebrow, bride, groom, quote, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);
  const name = "font-serif block text-[clamp(2.75rem,min(13vw,9dvh),5rem)] leading-none font-semibold break-words";

  return (
    <motion.div variants={heroItem} className="mx-auto w-full max-w-sm overflow-hidden rounded-[2.5rem] bg-(--inv-card) shadow-[0_30px_60px_-30px_rgb(0_0_0/0.4)]">
      <div>
        <OrnamentBand motif={template.theme.motif} />
        <div className="px-4 py-7 short:py-4">
          {cover ? <CoverPhoto photo={cover} alt={coverAlt(template)} shape="circle" /> : <CoverPlaceholder />}
          <p className="text-[11px] font-semibold tracking-[0.28em] text-(--inv-accent) uppercase">{eyebrow}</p>
          <h1 className="mt-5 short:mt-2">
            <span className={name}>
              <FitName text={bride} glyph={0.58} />
            </span>
            <span className="sr-only"> ба </span>
            <Ornament className="my-3 short:my-1" />
            <span className={name}>
              <FitName text={groom} glyph={0.58} />
            </span>
          </h1>
          <p className="font-serif mx-auto mt-5 max-w-xs text-lg leading-snug text-balance text-(--inv-fg-2) italic short:mt-2">{quote}</p>
          <div className="mt-6 inline-block rounded-full bg-(--inv-accent) px-8 py-3 text-(--inv-on-accent) short:mt-3">
            <p className="font-serif text-xl leading-tight lining-nums">{formatLongDate(date)}</p>
            <p className="mt-1 text-xs tracking-[0.2em] uppercase">
              {date.weekday} · {date.time}
            </p>
          </div>
        </div>
        <OrnamentBand motif={template.theme.motif} />
      </div>
    </motion.div>
  );
}
