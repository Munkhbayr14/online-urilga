"use client";

import { useEffect, useState } from "react";
import { mapsEmbedUrl } from "@/lib/maps";

/** Waits until typing pauses, so the map doesn't reload on every keystroke. */
function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

/**
 * A non-interactive Google map. It is only a picture of the place: one-finger
 * page scrolling never gets caught by the map, and the surrounding link opens
 * the real Google Maps (the app on phones), which handles directions far better.
 */
export function MapEmbed({ query, className = "" }: { query: string; className?: string }) {
  const src = useDebouncedValue(mapsEmbedUrl(query), 700);
  return (
    <iframe
      src={src}
      title="Байршлын газрын зураг"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      tabIndex={-1}
      aria-hidden
      className={`pointer-events-none border-0 ${className}`}
    />
  );
}
