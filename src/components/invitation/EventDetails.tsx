"use client";

import { CalendarPlus, ExternalLink, Navigation, PenLine } from "lucide-react";
import { getEventDateParts, googleCalendarUrl } from "@/lib/date";
import { resolveLocation } from "@/lib/maps";
import { eventTitle } from "@/lib/theme";
import type { InvitationTemplate } from "@/types/invitation";
import { MapEmbed } from "./MapEmbed";
import { Reveal } from "./editorial";
import { RevealSection, SectionHeading } from "./primitives";

const linkButton =
  "mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-(--inv-accent)/10 px-5 text-sm font-semibold text-(--inv-accent) transition hover:bg-(--inv-accent) hover:text-(--inv-on-accent) focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--inv-accent)/30";

const microLabel = "text-[11px] tracking-[0.25em] uppercase opacity-70";

export function EventDetails({
  template,
  onEdit,
}: {
  template: InvitationTemplate;
  onEdit?: () => void;
}) {
  const { sampleData } = template;
  const { venue } = sampleData;
  const date = getEventDateParts(sampleData.eventDate);
  const location = [venue.name, venue.hall, venue.address].filter(Boolean).join(", ");
  const place = resolveLocation(venue);

  return (
    <RevealSection aria-labelledby="details-title">
      <SectionHeading
        id="details-title"
        eyebrow="Дэлгэрэнгүй"
        title="Хэзээ, хаана"
        onEdit={onEdit}
        editLabel="Огноо, байршил засах"
      />

      <div className="grid gap-20 text-center sm:grid-cols-2 sm:gap-10">
        <div>
          <h3 className={microLabel}>Хэзээ</h3>
          <p className="font-serif mt-4 text-[7.5rem] leading-[0.85] font-light tracking-tight text-(--inv-accent) lining-nums">{date.day}</p>
          <p className="font-serif mt-4 text-3xl lining-nums">
            {date.year} оны {date.month}-р сар
          </p>
          <p className="mt-2 text-(--inv-fg-2)">
            {date.weekday}, {date.time} цагт
          </p>
          {onEdit ? (
            // Host preview: change the date instead of leaving the page.
            <button type="button" onClick={onEdit} className={linkButton}>
              <PenLine className="size-4" aria-hidden />
              Огноо, цаг засах
            </button>
          ) : (
            <a
              href={googleCalendarUrl({ title: eventTitle(template), iso: sampleData.eventDate, location, details: sampleData.message })}
              target="_blank"
              rel="noopener noreferrer"
              className={linkButton}
            >
              <CalendarPlus className="size-4" aria-hidden />
              Календарьт нэмэх
            </a>
          )}
        </div>

        <div>
          <h3 className={microLabel}>Хаана</h3>
          <p className="font-serif mt-4 text-5xl leading-[0.95] font-light tracking-tight text-balance break-words">
            <Reveal>{venue.name}</Reveal>
          </p>
          {venue.hall && <p className="font-serif mt-4 text-2xl text-(--inv-accent) italic">{venue.hall}</p>}
          <p className="mx-auto mt-2 max-w-xs text-pretty break-words text-(--inv-fg-2)">{venue.address}</p>
          {onEdit ? (
            <button type="button" onClick={onEdit} className={linkButton}>
              <PenLine className="size-4" aria-hidden />
              Байршил засах
            </button>
          ) : (
            <a href={place.href} target="_blank" rel="noopener noreferrer" className={linkButton}>
              <Navigation className="size-4" aria-hidden />
              Зам заалгах
            </a>
          )}
        </div>
      </div>

      {/* Map preview, full bleed on phones and melting into the page – tapping opens Google Maps */}
      <a
        href={place.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${venue.name || "Байршил"} – Google Maps-ээр нээх`}
        className="group relative -mx-6 mt-16 block h-72 overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--inv-accent)/30 sm:mx-0 sm:rounded-[2.5rem]"
      >
        <MapEmbed
          query={place.embedQuery}
          className="absolute inset-0 size-full [mask-image:linear-gradient(180deg,transparent,black_18%,black_82%,transparent)] sm:[mask-image:none]"
        />
        <span className="absolute bottom-10 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white/95 px-4 py-2.5 text-xs font-semibold whitespace-nowrap text-neutral-900 shadow-lg transition group-hover:bg-white sm:bottom-4">
          <ExternalLink className="size-3.5" aria-hidden />
          Томоор харах
        </span>
      </a>

      {sampleData.dressCode && (
        <div className="mt-16 text-center">
          <h3 className={microLabel}>Хувцаслалт</h3>
          <p className="font-serif mx-auto mt-3 max-w-md text-3xl leading-snug text-balance italic">{sampleData.dressCode}</p>
        </div>
      )}
    </RevealSection>
  );
}
