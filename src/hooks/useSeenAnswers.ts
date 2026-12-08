"use client";

import { useSyncExternalStore } from "react";
import { isRecord } from "@/lib/content";

/** How many RSVP answers the host has already looked at, per invitation, on this device. */

type Seen = Record<string, number>;

const STORAGE_KEY = "online-urilga:seen:v1";
const EMPTY: Seen = {};

let cache: Seen | null = null;
const listeners = new Set<() => void>();

function getSnapshot(): Seen {
  if (cache) return cache;
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    cache = isRecord(parsed) ? (parsed as Seen) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function markAnswersSeen(slug: string, count: number) {
  if (getSnapshot()[slug] === count) return;
  cache = { ...getSnapshot(), [slug]: count };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Storage blocked: the badge simply returns on the next visit.
  }
  for (const listener of listeners) listener();
}

export const useSeenAnswers = () => useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
