import type { EventVenue } from "@/types/invitation";

/**
 * Turns whatever the host typed in the "Google Maps" field into a safe link and
 * an embeddable map. Accepted input:
 *  - a Google Maps share link (maps.app.goo.gl/…, google.com/maps/place/…)
 *  - raw coordinates ("47.9185, 106.9176")
 *  - any search text ("Shangri-La Ulaanbaatar")
 *  - nothing → falls back to the venue name + address
 * Only Google Maps hosts are ever used as an href, so a pasted link can never
 * point guests somewhere else.
 */

export type LocationKind = "link" | "coords" | "search" | "address" | "invalid-link";

export interface ResolvedLocation {
  kind: LocationKind;
  /** Opens Google Maps (the app on phones). */
  href: string;
  /** What the embedded map centres on. */
  embedQuery: string;
}

const GOOGLE_HOST = /^(?:www\.)?google\.[a-z]{2,3}(?:\.[a-z]{2})?$/i;
const MAPS_GOOGLE_HOST = /^maps\.google\.[a-z]{2,3}(?:\.[a-z]{2})?$/i;
const COORDS = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/;

export function googleMapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Keyless Google Maps embed. */
export function mapsEmbedUrl(query: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&hl=mn&output=embed`;
}

function looksLikeUrl(text: string): boolean {
  return /^(?:https?:\/\/|www\.|maps\.|goo\.gl\/|google\.)/i.test(text.trim());
}

/** A Google Maps URL, or null if `text` is anything else. */
export function parseMapsLink(text: string): URL | null {
  const trimmed = text.trim();
  if (!looksLikeUrl(trimmed)) return null;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname;
  const isMaps =
    host === "maps.app.goo.gl" ||
    MAPS_GOOGLE_HOST.test(host) ||
    (host === "goo.gl" && url.pathname.startsWith("/maps")) ||
    (GOOGLE_HOST.test(host) && url.pathname.startsWith("/maps"));
  if (!isMaps) return null;
  url.protocol = "https:";
  return url;
}

/** "lat,lng" when the text pins an exact spot, else null. */
export function extractCoords(text: string): string | null {
  const plain = COORDS.exec(text);
  if (plain) return `${plain[1]},${plain[2]}`;
  // Place pin (most precise) – "…!3d47.91!4d106.91…"
  const pin = /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(text);
  if (pin) return `${pin[1]},${pin[2]}`;
  // Map centre – "…/@47.91,106.91,17z"
  const at = /@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(text);
  if (at) return `${at[1]},${at[2]}`;
  const link = parseMapsLink(text);
  if (link) {
    for (const key of ["q", "query", "destination", "ll"]) {
      const match = COORDS.exec(link.searchParams.get(key) ?? "");
      if (match) return `${match[1]},${match[2]}`;
    }
  }
  return null;
}

/** "/maps/place/Shangri-La+Hotel/…" → "Shangri-La Hotel" */
function placeName(url: URL): string | null {
  const match = /\/maps\/place\/([^/]+)/.exec(url.pathname);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1].replace(/\+/g, " "));
  } catch {
    return null;
  }
}

export function venueAddressQuery(venue: EventVenue): string {
  return [venue.name, venue.address].filter((part) => part?.trim()).join(", ");
}

export function resolveLocation(venue: EventVenue): ResolvedLocation {
  const input = venue.mapsQuery.trim();
  const fallback = venueAddressQuery(venue) || "Ulaanbaatar";
  const coords = input ? extractCoords(input) : null;

  if (!input) return { kind: "address", href: googleMapsUrl(fallback), embedQuery: fallback };

  const link = parseMapsLink(input);
  if (link) {
    return { kind: "link", href: link.href, embedQuery: coords ?? placeName(link) ?? fallback };
  }
  if (looksLikeUrl(input)) {
    return { kind: "invalid-link", href: googleMapsUrl(fallback), embedQuery: fallback };
  }
  if (coords) return { kind: "coords", href: googleMapsUrl(coords), embedQuery: coords };
  return { kind: "search", href: googleMapsUrl(input), embedQuery: input };
}

/** True when the field pins the place on its own (a link or coordinates), not just a search word. */
export function isPreciseLocation(mapsQuery: string): boolean {
  return parseMapsLink(mapsQuery) !== null || extractCoords(mapsQuery) !== null;
}
