"use client";

import { motion } from "framer-motion";
import { Scissors } from "lucide-react";
import { formatDotDate, formatLongDate, getEventDateParts } from "@/lib/date";
import type { HaircutLayout, InvitationPhoto, TemplateOf } from "@/types/invitation";
import { CoverPhoto } from "../CoverPhoto";
import { FitName, heroItem } from "../primitives";
import { Knot } from "./Knot";

type Template = TemplateOf<"haircut">;
type Props = { template: Template; cover?: InvitationPhoto };

const coverAlt = ({ sampleData }: Template) => `${sampleData.childName}-ийн зураг`;

/** Headline block of the three first-haircut designs. */
export function HaircutHero({ layout, ...props }: Props & { layout: HaircutLayout }) {
  switch (layout) {
    case "heritage":
      return <Heritage {...props} />;
    case "party":
      return <Party {...props} />;
    case "steppe":
      return <Steppe {...props} />;
  }
}

function Parents({ template, className = "" }: { template: Template; className?: string }) {
  const { father, mother } = template.sampleData;
  return (
    <dl className={`mx-auto grid max-w-xs grid-cols-2 gap-3 ${className}`}>
      {[
        ["Аав", father],
        ["Ээж", mother],
      ].map(([label, name]) => (
        <div key={label} className="min-w-0">
          <dt className="text-[11px] tracking-[0.25em] text-(--inv-fg-2) uppercase">{label}</dt>
          <dd className="mt-1 text-base font-semibold break-words">
            <FitName text={name} glyph={0.64} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A gold double frame knotted at the corners, with the hadag and the scissors of the rite. */
function Heritage({ template, cover }: Props) {
  const { eyebrow, childName, childAge, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);

  return (
    <motion.div variants={heroItem} className="relative mx-auto w-full max-w-sm border-2 border-(--inv-accent) p-1.5">
      {["-top-4 -left-4 bg-(--inv-bg)", "-top-4 -right-4 bg-(--inv-bg)", "-bottom-4 -left-4 bg-(--inv-bg-2)", "-bottom-4 -right-4 bg-(--inv-bg-2)"].map((corner) => (
        <span key={corner} className={`absolute ${corner} grid size-9 place-items-center rounded-full text-(--inv-accent)`}>
          <Knot />
        </span>
      ))}
      <div className="border border-(--inv-accent)/60 px-4 py-9 short:py-4">
        {cover && <CoverPhoto photo={cover} alt={coverAlt(template)} shape="circle" />}
        <p className="mx-auto max-w-[15rem] text-[11px] font-semibold tracking-[0.28em] text-(--inv-accent) uppercase">{eyebrow}</p>

        {/* Хайч on a blue хадаг */}
        <div aria-hidden className="relative my-6 flex justify-center short:my-2">
          <span className="absolute top-1/2 h-4 w-full -translate-y-1/2 bg-linear-to-r from-transparent via-[#2F7FD0] to-transparent" />
          <span className="relative grid size-14 place-items-center rounded-full border-2 border-(--inv-accent) bg-(--inv-bg) text-(--inv-accent)">
            <Scissors className="size-6 -rotate-90" />
          </span>
        </div>

        <h1 className="font-serif text-[clamp(3rem,min(14vw,10dvh),5.5rem)] leading-none font-semibold break-words text-(--inv-accent)">
          <FitName text={childName} glyph={0.58} />
        </h1>
        <p className="font-serif mt-3 text-2xl lining-nums">{childAge} · Үсний найр</p>
        <Parents template={template} className="mt-6 border-y border-(--inv-accent)/40 py-4 short:mt-3 short:py-2" />
        <p className="font-serif mt-6 text-xl lining-nums short:mt-3">{formatLongDate(date)}</p>
        <p className="mt-1 text-sm text-(--inv-fg-2)">
          {date.weekday} · {date.time}
        </p>
      </div>
    </motion.div>
  );
}

/** Playful: a sticker for the age, bright and round everywhere. */
function Party({ template, cover }: Props) {
  const { eyebrow, childName, childAge, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);

  return (
    <>
      <motion.p
        variants={heroItem}
        className="inline-block -rotate-2 rounded-full bg-[#BFE6DA] px-5 py-2 text-xs font-bold tracking-[0.12em] text-[#1F4A40] uppercase"
      >
        {eyebrow}
      </motion.p>
      {cover && (
        <div className="mt-6">
          <CoverPhoto photo={cover} alt={coverAlt(template)} shape="circle" />
        </div>
      )}
      <motion.div variants={heroItem} className={`mx-auto w-fit rotate-6 short:mt-2 ${cover ? "-mt-2" : "mt-7"}`}>
        <div className="grid size-24 place-items-center rounded-full border-4 border-dashed border-white bg-(--inv-accent) text-white shadow-xl short:size-16">
          <p className="font-display text-lg leading-tight font-bold">
            <Scissors aria-hidden className="mx-auto mb-1 size-5 short:hidden" />
            {childAge}
          </p>
        </div>
      </motion.div>
      <motion.h1
        variants={heroItem}
        className="font-display mt-6 text-[clamp(2.75rem,min(13vw,11dvh),6rem)] leading-none font-extrabold break-words [text-shadow:0.06em_0.06em_0_#BFE6DA] short:mt-2"
      >
        <FitName text={childName} glyph={0.9} />
      </motion.h1>
      <motion.p variants={heroItem} className="mt-3 text-xl font-semibold text-(--inv-accent)">
        Үсний найр
      </motion.p>
      <motion.div variants={heroItem} className="mx-auto mt-6 w-full max-w-sm rounded-3xl bg-(--inv-card) p-4 shadow-lg short:mt-3">
        <Parents template={template} />
        <p className="mt-3 border-t-2 border-dotted border-(--inv-accent)/50 pt-3 text-sm font-bold">
          {formatDotDate(date)} · {date.weekday} · {date.time}
        </p>
      </motion.div>
    </>
  );
}

/** Sky, rolling hills and a ger: the ceremony out on the steppe. */
function Landscape() {
  return (
    <svg aria-hidden viewBox="0 0 400 130" preserveAspectRatio="xMidYMax slice" className="h-[clamp(6rem,17dvh,10rem)] w-full short:h-16">
      <circle cx="322" cy="34" r="17" fill="#E3B23C" />
      <g fill="#fff">
        <path d="M44 44a11 11 0 0 1 20-6 14 14 0 0 1 26 5 9 9 0 0 1 1 18H48a9 9 0 0 1-4-17Z" opacity=".9" />
        <path d="M240 24a8 8 0 0 1 15-3 10 10 0 0 1 18 5 6 6 0 0 1 0 12h-31a7 7 0 0 1-2-14Z" opacity=".75" />
      </g>
      <path d="M0 88Q70 52 150 82T300 70Q355 62 400 78V130H0Z" fill="#8FBFA4" />
      <path d="M0 108Q90 78 190 104T400 98V130H0Z" fill="#2E7D5B" />
      {/* Гэр */}
      <g transform="translate(150 70)">
        <path d="M0 22Q25-4 50 22Z" fill="#fff" stroke="#2B5D8C" strokeWidth="1.5" />
        <rect y="22" width="50" height="22" fill="#fff" stroke="#2B5D8C" strokeWidth="1.5" />
        <path d="M0 28H50" stroke="#2B5D8C" strokeWidth="1.5" />
        <rect x="19" y="28" width="12" height="16" fill="#C9561E" />
        <path d="M25 8V1" stroke="#2B5D8C" strokeWidth="2" />
      </g>
    </svg>
  );
}

function Steppe({ template, cover }: Props) {
  const { eyebrow, childName, childAge, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);

  return (
    <>
      <motion.p variants={heroItem} className="text-[11px] font-semibold tracking-[0.3em] text-(--inv-accent) uppercase">
        {eyebrow}
      </motion.p>
      {cover && (
        <div className="mt-5">
          <CoverPhoto photo={cover} alt={coverAlt(template)} shape="circle" />
        </div>
      )}
      <motion.h1
        variants={heroItem}
        className={`text-[clamp(3rem,min(15vw,11dvh),6.5rem)] leading-none font-extrabold tracking-tight break-words short:mt-2 ${cover ? "" : "mt-5"}`}
      >
        <FitName text={childName} glyph={0.7} />
      </motion.h1>
      <motion.p variants={heroItem} className="mt-2 text-lg text-(--inv-fg-2)">
        {childAge} · Үсний найр
      </motion.p>
      <motion.div variants={heroItem} className="-mx-6 mt-4 sm:mx-auto sm:max-w-md sm:overflow-hidden sm:rounded-b-3xl short:mt-1">
        <Landscape />
        {/* The ground carries on under the details */}
        <div className="bg-[#2E7D5B] px-6 pt-2 pb-5 text-white short:pb-2">
          <Parents template={template} className="[&_dt]:text-white/75" />
          <p className="mt-3 border-t border-white/35 pt-3 text-sm font-semibold tabular-nums">
            {formatDotDate(date)} · {date.weekday} · {date.time}
          </p>
        </div>
      </motion.div>
    </>
  );
}
