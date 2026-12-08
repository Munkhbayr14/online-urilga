"use client";

import { CalendarDays, CalendarPlus, ExternalLink, MapPin, Navigation, Shirt } from "lucide-react";
import { formatLongDate, getEventDateParts, googleCalendarUrl } from "@/lib/date";
import { resolveLocation } from "@/lib/maps";
import { eventTitle } from "@/lib/theme";
import type { InvitationTemplate } from "@/types/invitation";
import { MapEmbed } from "./MapEmbed";
import { RevealSection, SectionHeading, Surface } from "./primitives";

function IconBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="grid size-11 place-items-center rounded-2xl bg-(--inv-accent)/12 text-(--inv-accent)">{children}</span>
  );
}

const linkButton =
  "mt-6 inline-flex min-h-10 items-center gap-2 rounded-full border border-(--inv-accent)/40 px-4 py-2 text-sm font-medium text-(--inv-accent) transition hover:bg-(--inv-accent) hover:text-(--inv-on-accent) focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--inv-accent)/30";

export function EventDetails({
  template,
  headingFont,
  onEdit,
}: {
  template: InvitationTemplate;
  headingFont: string;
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
        headingFont={headingFont}
        onEdit={onEdit}
        editLabel="Огноо, байршил засах"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Surface>
          <IconBadge>
            <CalendarDays className="size-5" aria-hidden />
          </IconBadge>
          <h3 className="mt-5 text-xs font-semibold tracking-[0.2em] text-(--inv-fg-2) uppercase">Хэзээ</h3>
          <p className={`${headingFont} mt-2 text-2xl leading-snug`}>{formatLongDate(date)}</p>
          <p className="mt-1 text-(--inv-fg-2)">
            {date.weekday}, {date.time} цагт эхэлнэ
          </p>
          <a
            href={googleCalendarUrl({ title: eventTitle(template), iso: sampleData.eventDate, location, details: sampleData.message })}
            target="_blank"
            rel="noopener noreferrer"
            className={linkButton}
          >
            <CalendarPlus className="size-4" aria-hidden />
            Календарьт нэмэх
          </a>
        </Surface>

        <Surface>
          <IconBadge>
            <MapPin className="size-5" aria-hidden />
          </IconBadge>
          <h3 className="mt-5 text-xs font-semibold tracking-[0.2em] text-(--inv-fg-2) uppercase">Хаана</h3>
          <p className={`${headingFont} mt-2 text-2xl leading-snug break-words`}>{venue.name}</p>
          <p className="mt-1 break-words text-(--inv-fg-2)">
            {venue.hall && <span className="block">{venue.hall}</span>}
            {venue.address}
          </p>
          <a href={place.href} target="_blank" rel="noopener noreferrer" className={linkButton}>
            <Navigation className="size-4" aria-hidden />
            Google Maps-ээр очих
          </a>
        </Surface>
      </div>

      {/* Map preview – the whole card opens Google Maps */}
      <a
        href={place.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${venue.name || "Байршил"} – Google Maps-ээр нээх`}
        className="group relative mt-4 block h-56 overflow-hidden rounded-3xl border border-(--inv-line) bg-(--inv-card) focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--inv-accent)/30 sm:h-72"
      >
        <MapEmbed query={place.embedQuery} className="absolute inset-0 size-full" />
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 text-xs font-semibold text-neutral-900 shadow-lg transition group-hover:bg-white">
          <ExternalLink className="size-3.5" aria-hidden />
          Томоор харах
        </span>
      </a>

      {sampleData.dressCode && (
        <Surface className="mt-4 flex items-center gap-4 py-5!">
          <IconBadge>
            <Shirt className="size-5" aria-hidden />
          </IconBadge>
          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] text-(--inv-fg-2) uppercase">Хувцаслалт</h3>
            <p className="mt-1">{sampleData.dressCode}</p>
          </div>
        </Surface>
      )}
    </RevealSection>
  );
}
