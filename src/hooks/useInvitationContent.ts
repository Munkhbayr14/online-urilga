"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { applyDraft, isRecord, startingDraft, type Draft } from "@/lib/content";
import { CONTENT_KEY } from "@/lib/storage";
import type { BirthdaySampleData, HaircutSampleData, HousewarmingSampleData, InvitationTemplate, NewYearSampleData, WeddingSampleData } from "@/types/invitation";

/**
 * The host's own invitation text (names, date, venue, schedule…), one set per
 * invitation (see lib/storage). Templates are only designs: switching between two wedding
 * templates keeps the couple's details. Each design plays its own track until
 * the host chooses one.
 *
 * The draft lives in localStorage so it survives a reload on the same device;
 * publishing (see `useOrders`) copies it to the server for guests.
 */

type MusicKey = "mp3Url" | "musicTitle";

/** Any editable field of any category. */
export type ContentPatch = Partial<
  Omit<WeddingSampleData & NewYearSampleData & BirthdaySampleData & HaircutSampleData & HousewarmingSampleData, MusicKey>
>;

type Drafts = Partial<Record<string, Draft>>;

const EMPTY: Drafts = {};

/* ------------------------------ tiny store ------------------------------- */

let cache: Drafts | null = null;
const listeners = new Set<() => void>();

function load(): Drafts {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(CONTENT_KEY) ?? "null");
    return isRecord(parsed) ? (parsed as Drafts) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): Drafts {
  cache ??= load();
  return cache;
}

const getServerSnapshot = () => EMPTY;

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keep several open tabs in step.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== CONTENT_KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function save(next: Drafts) {
  cache = next;
  try {
    window.localStorage.setItem(CONTENT_KEY, JSON.stringify(next));
  } catch {
    // Private mode or full storage: keep the edits for this visit at least.
  }
  for (const listener of listeners) listener();
}

/* ------------------------------- helpers -------------------------------- */

let itemSeq = 0;
export const newScheduleId = () => `item-${Date.now().toString(36)}-${++itemSeq}`;

/** A new invitation becomes a published one (or back): its text goes with it. */
export function moveDraft(from: string, to: string) {
  const next = { ...getSnapshot() };
  if (!next[from]) return;
  next[to] = next[from];
  delete next[from];
  save(next);
}

/* --------------------------------- hook ---------------------------------- */

export interface InvitationContent {
  /** The template with the host's text applied. */
  template: InvitationTemplate;
  /** True once the host changed anything in this category. */
  isCustomized: boolean;
  update: (patch: ContentPatch) => void;
  /** Back to the template's sample text. */
  reset: () => void;
}

export function useInvitationContent(baseTemplate: InvitationTemplate, draftKey: string): InvitationContent {
  const drafts = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const draft = drafts[draftKey];

  const template = useMemo(() => applyDraft(baseTemplate, draft), [baseTemplate, draft]);

  const update = useCallback(
    (patch: ContentPatch) => {
      const current = getSnapshot();
      const existing = current[draftKey];
      const base = isRecord(existing) ? existing : startingDraft(baseTemplate);
      save({ ...current, [draftKey]: { ...base, ...patch } });
    },
    [baseTemplate, draftKey],
  );

  const reset = useCallback(() => {
    const next = { ...getSnapshot() };
    delete next[draftKey];
    save(next);
  }, [draftKey]);

  return { template, isCustomized: isRecord(draft), update, reset };
}
