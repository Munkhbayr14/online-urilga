"use client";

import { motion } from "framer-motion";
import { formatDotDate, getEventDateParts } from "@/lib/date";
import type { NewYearLayout, TemplateOf } from "@/types/invitation";
import { Mask } from "../editorial";
import { heroItem } from "../primitives";

type Template = TemplateOf<"new-year">;

/** Headline block of the three New Year designs. */
export function NewYearHero({ template, layout }: { template: Template; layout: NewYearLayout }) {
  switch (layout) {
    case "midnight":
      return <Midnight template={template} />;
    case "ticket":
      return <Ticket template={template} />;
    case "editorial":
      return <Editorial template={template} />;
  }
}

/** The year lit up like a stage sign. */
function Midnight({ template }: { template: Template }) {
  const { eyebrow, organization, galaTitle, year } = template.sampleData;
  return (
    <>
      <motion.p variants={heroItem} className="text-[11px] font-semibold tracking-[0.32em] text-(--inv-accent) uppercase sm:text-xs">
        {eyebrow}
      </motion.p>
      <motion.p variants={heroItem} className="mt-5 text-sm tracking-[0.2em] text-(--inv-fg-2) uppercase short:mt-2">
        {organization}
      </motion.p>
      <motion.h1
        variants={heroItem}
        className="font-display mx-auto mt-3 max-w-xl text-[clamp(1.6rem,min(6.5vw,7dvh),3.25rem)] leading-[1.15] text-balance break-words"
      >
        <Mask>{galaTitle}</Mask>
      </motion.h1>
      <motion.div variants={heroItem} className="relative mt-4 short:mt-1">
        <span
          aria-hidden
          className="absolute inset-x-0 top-1/2 -z-10 mx-auto h-[160%] max-w-lg -translate-y-1/2 bg-[radial-gradient(50%_50%,var(--inv-accent),transparent)] opacity-25"
        />
        <p
          aria-label={`${year} он`}
          className="font-display text-[clamp(4rem,min(25vw,24dvh),13rem)] leading-none font-bold tracking-tight text-(--inv-accent) [text-shadow:0_0_0.35em_color-mix(in_srgb,var(--inv-accent)_55%,transparent)]"
        >
          {year}
        </p>
        <span
          aria-hidden
          className="mx-auto mt-3 block h-px w-4/5 max-w-md bg-linear-to-r from-transparent via-(--inv-accent) to-transparent short:mt-1"
        />
      </motion.div>
    </>
  );
}

/** A printed gala pass: the invitation on top, date and hall on the tear-off stub. */
function Ticket({ template }: { template: Template }) {
  const { eyebrow, organization, galaTitle, year, eventDate, venue } = template.sampleData;
  const date = getEventDateParts(eventDate);
  // Half-circle bites where the stub tears off.
  const notch = (edge: "top" | "bottom") => {
    const mask = `radial-gradient(circle at ${edge} left, transparent 13px, #000 14px) left / 51% 100% no-repeat, radial-gradient(circle at ${edge} right, transparent 13px, #000 14px) right / 51% 100% no-repeat`;
    return { mask, WebkitMask: mask };
  };
  const stub = [
    { label: "Огноо", value: formatDotDate(date).slice(5) },
    { label: "Цаг", value: date.time },
    { label: "Танхим", value: venue.hall || venue.name },
  ];

  return (
    <motion.div variants={heroItem} className="mx-auto w-full max-w-sm drop-shadow-[0_24px_32px_rgb(0_0_0/0.35)]">
      <div className="rounded-t-3xl bg-(--inv-card) p-3 pb-0" style={notch("bottom")}>
        <div className="px-4 pt-8 pb-7 short:pt-4 short:pb-3">
          <p className="text-[11px] font-semibold tracking-[0.28em] text-(--inv-accent) uppercase">{eyebrow}</p>
          <p className="mt-4 text-xs tracking-[0.18em] text-(--inv-fg-2) uppercase short:mt-2">{organization}</p>
          <h1 className="font-serif mt-3 text-[clamp(2.1rem,min(10vw,9dvh),3.5rem)] leading-[1.05] text-balance break-words">
            <Mask>{galaTitle}</Mask>
          </h1>
          <p
            aria-label={`${year} он`}
            className="font-serif mt-3 text-[clamp(2.75rem,min(15vw,12dvh),5rem)] leading-none text-(--inv-accent) italic lining-nums"
          >
            {year}
          </p>
        </div>
      </div>
      <div className="rounded-b-3xl bg-(--inv-card) p-3 pt-0" style={notch("top")}>
        <dl className="mx-1 grid grid-cols-[1fr_1fr_1.4fr] border-t border-dashed border-(--inv-accent)/60 pt-5 pb-3 short:pt-3 short:pb-1">
          {stub.map((cell) => (
            <div key={cell.label} className="min-w-0 px-1">
              <dt className="text-[10px] tracking-[0.2em] text-(--inv-fg-2) uppercase">{cell.label}</dt>
              <dd className="font-serif mt-1 text-lg leading-tight break-words lining-nums">{cell.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </motion.div>
  );
}

/** Magazine cover, centred: the year huge (stacked on phones), hairline-thin details. */
function Editorial({ template }: { template: Template }) {
  const { eyebrow, organization, galaTitle, year, eventDate } = template.sampleData;
  const date = getEventDateParts(eventDate);
  const digits = String(year);

  return (
    <div className="mx-auto w-full max-w-xl text-center">
      <motion.div variants={heroItem}>
        <p className="text-sm font-semibold break-words">{organization}</p>
        <p className="mt-0.5 text-xs text-(--inv-fg-2)">{eyebrow}</p>
      </motion.div>
      <motion.p
        variants={heroItem}
        aria-label={`${year} он`}
        className="mt-5 text-[clamp(5rem,min(40vw,21dvh),14rem)] leading-[0.82] font-extrabold tracking-[-0.06em] text-(--inv-accent) tabular-nums pr-[0.06em] sm:text-[min(16rem,38vw,26dvh)] short:mt-2"
      >
        <span aria-hidden className="block sm:inline short:inline">{digits.slice(0, 2)}</span>
        <span aria-hidden className="block sm:inline short:inline">{digits.slice(2)}</span>
      </motion.p>
      <motion.h1
        variants={heroItem}
        className="mt-6 text-[clamp(1.9rem,min(9vw,8dvh),3.75rem)] leading-[1.05] font-bold tracking-tight text-balance break-words short:mt-3"
      >
        <Mask>{galaTitle}</Mask>
      </motion.h1>
      <motion.p
        variants={heroItem}
        className="mx-auto mt-6 flex w-fit flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full bg-(--inv-accent)/10 px-6 py-3 text-sm font-semibold tabular-nums short:mt-3"
      >
        <span>{formatDotDate(date)}</span>
        <span aria-hidden className="size-1 rounded-full bg-(--inv-accent)" />
        <span>{date.weekday}</span>
        <span aria-hidden className="size-1 rounded-full bg-(--inv-accent)" />
        <span>{date.time}</span>
      </motion.p>
    </div>
  );
}
