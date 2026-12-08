"use client";

import { CircleAlert, CircleCheck, ExternalLink, Info } from "lucide-react";
import { useId } from "react";
import { getTemplatesByCategory } from "@/data/templates";
import { googleMapsUrl, isPreciseLocation, resolveLocation, venueAddressQuery, type LocationKind } from "@/lib/maps";
import type { CategoryId, EventVenue } from "@/types/invitation";
import { MapEmbed } from "../invitation/MapEmbed";
import { FieldShell, inputClass, TextField } from "./fields";

const STATUS: Record<LocationKind, { tone: "ok" | "info" | "warn"; text: (venue: EventVenue) => string }> = {
  link: { tone: "ok", text: () => "Google Maps-ийн холбоос холбогдлоо. Зочид яг энэ байршил руу очно." },
  coords: { tone: "ok", text: () => "Координатаар яг байршлыг заалаа." },
  search: { tone: "info", text: (v) => `Google Maps дээр «${v.mapsQuery.trim()}» гэж хайна. Яг байршлыг заахын тулд холбоос оруулаарай.` },
  address: { tone: "info", text: () => "Холбоос оруулаагүй тул газрын нэр, хаягаар хайна. Яг байршлыг заахын тулд холбоос оруулаарай." },
  "invalid-link": { tone: "warn", text: () => "Энэ нь Google Maps-ийн холбоос биш байна. Одоохондоо газрын нэр, хаягаар хайна." },
};

const TONE = {
  ok: { Icon: CircleCheck, className: "bg-emerald-50 text-emerald-800" },
  info: { Icon: Info, className: "bg-neutral-100 text-neutral-600" },
  warn: { Icon: CircleAlert, className: "bg-amber-50 text-amber-900" },
};

/** Venue name, hall, address and the Google Maps pin. */
export function LocationFields({
  categoryId,
  venue,
  onChange,
}: {
  categoryId: CategoryId;
  venue: EventVenue;
  onChange: (venue: EventVenue) => void;
}) {
  const mapId = useId();
  const place = resolveLocation(venue);
  const status = STATUS[place.kind];
  const { Icon, className: toneClass } = TONE[status.tone];

  function setVenue(patch: Partial<EventVenue>) {
    const next = { ...venue, ...patch };
    // The sample's search word belongs to the sample venue: once the host types
    // their own place, let the map follow the new name and address instead.
    const isSampleQuery = getTemplatesByCategory(categoryId).some((t) => t.sampleData.venue.mapsQuery === venue.mapsQuery);
    if (("name" in patch || "address" in patch) && isSampleQuery && !isPreciseLocation(venue.mapsQuery)) {
      next.mapsQuery = "";
    }
    onChange(next);
  }

  return (
    <>
      <TextField label="Газрын нэр" value={venue.name} maxLength={60} placeholder="Жишээ нь: Шангри-Ла зочид буудал" onChange={(name) => setVenue({ name })} />
      <TextField label="Танхим, давхар" optional value={venue.hall ?? ""} maxLength={60} placeholder="Жишээ нь: Их танхим, 2 давхар" onChange={(hall) => setVenue({ hall: hall || undefined })} />
      <TextField label="Хаяг" value={venue.address} maxLength={120} placeholder="Дүүрэг, хороо, гудамж, байр" onChange={(address) => setVenue({ address })} />

      <FieldShell id={mapId} label="Google Maps байршил" optional>
        <input
          id={mapId}
          type="text"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={venue.mapsQuery}
          maxLength={500}
          placeholder="https://maps.app.goo.gl/…"
          aria-describedby={`${mapId}-status`}
          onChange={(event) => setVenue({ mapsQuery: event.target.value })}
          className={inputClass}
        />
        <p id={`${mapId}-status`} role="status" className={`mt-2 flex items-start gap-2 rounded-xl px-3 py-2 text-xs leading-relaxed ${toneClass}`}>
          <Icon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {status.text(venue)}
        </p>

        <div className="relative mt-3 h-40 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
          <MapEmbed query={place.embedQuery} className="absolute inset-0 size-full" />
        </div>

        <details className="group mt-3 rounded-2xl border border-neutral-200 px-4 py-3 text-sm open:bg-neutral-50">
          <summary className="cursor-pointer list-none font-medium text-neutral-800 marker:hidden [&::-webkit-details-marker]:hidden">
            <span className="flex items-center justify-between gap-2">
              Холбоосыг яаж авах вэ?
              <span aria-hidden className="text-neutral-400 transition group-open:rotate-45">＋</span>
            </span>
          </summary>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-neutral-600">
            <li>Google Maps апп-аа нээгээд арга хэмжээ болох газраа хайж олно.</li>
            <li>
              Газрын нэр дээр дараад <b>«Хуваалцах»</b> (Share) товчийг дарна.
            </li>
            <li>
              <b>«Холбоосыг хуулах»</b> (Copy link)-ыг сонгоод дээрх талбарт буулгана.
            </li>
          </ol>
          <p className="mt-2 text-xs text-neutral-500">Координат (жишээ нь 47.9185, 106.9176) оруулж бас болно.</p>
          <a
            href={googleMapsUrl(venueAddressQuery(venue) || "Ulaanbaatar")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-semibold text-neutral-900 ring-1 ring-neutral-200 transition hover:bg-neutral-100"
          >
            <ExternalLink className="size-3.5" aria-hidden />
            Google Maps дээр хайж олох
          </a>
        </details>
      </FieldShell>
    </>
  );
}
