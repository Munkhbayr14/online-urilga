"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Live `matchMedia` result. Always `false` on the server and during hydration. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Matches the Tailwind `sm` breakpoint. */
export const SM_UP = "(min-width: 640px)";
export const LG_UP = "(min-width: 1024px)";
/** Phones in landscape and other short screens – keep in sync with the `short` variant in globals.css. */
export const SHORT_SCREEN = "(max-height: 540px)";
