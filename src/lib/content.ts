import { getTrack, NO_MUSIC } from "@/data/music";
import type { EventVenue, InvitationTemplate, ScheduleItem } from "@/types/invitation";

/**
 * The host's own text laid over a template. Shared by the browser (drafts in
 * localStorage) and the server (published invitations), so both read stored
 * content the same careful way: unknown keys, wrong types and oversized text
 * are dropped, never trusted.
 */

export type Draft = Record<string, unknown>;

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Generous caps: the editor's own limits are lower, these only stop abuse. */
const MAX_TEXT = 1000;
const MAX_SCHEDULE = 15;

const str = (value: unknown, max = MAX_TEXT) => (typeof value === "string" ? value.slice(0, max) : "");

/**
 * Sample schedule items get ids from their position. They must match between the
 * untouched template and the first draft, or the editor rows would remount
 * (and lose focus) on the first keystroke.
 */
export const keyed = (schedule: ScheduleItem[]) =>
  schedule.map((item, i) => (item.id ? item : { ...item, id: `sample-${i}` }));

/** Copy of a template's data to start editing from (the design's own track excluded: only a chosen `musicId` is kept). */
export function startingDraft(template: InvitationTemplate): Draft {
  const draft: Draft = { ...template.sampleData, schedule: keyed(template.sampleData.schedule) };
  delete draft.mp3Url;
  delete draft.musicTitle;
  return draft;
}

/** Lays a stored draft over a template, ignoring anything malformed. */
export function applyDraft(template: InvitationTemplate, draft: unknown): InvitationTemplate {
  if (!isRecord(draft)) {
    return {
      ...template,
      sampleData: { ...template.sampleData, schedule: keyed(template.sampleData.schedule) },
    } as InvitationTemplate;
  }
  const base = template.sampleData as unknown as Record<string, unknown>;
  const data: Record<string, unknown> = { ...base };

  for (const [key, value] of Object.entries(draft)) {
    switch (key) {
      // Only the id is trusted; the address and title always come from our own list.
      case "mp3Url":
      case "musicTitle":
        break;
      case "musicId": {
        const track = typeof value === "string" ? getTrack(value) : undefined;
        if (value !== NO_MUSIC && !track) break;
        data.musicId = value;
        data.mp3Url = track?.url ?? "";
        data.musicTitle = track?.title ?? "";
        break;
      }
      case "schedule":
        if (Array.isArray(value)) {
          data.schedule = value
            .filter(isRecord)
            .slice(0, MAX_SCHEDULE)
            .map(
              (item, i): ScheduleItem => ({
                id: str(item.id, 64) || `stored-${i}`,
                time: str(item.time, 5),
                title: str(item.title, 200),
                description: str(item.description, 300) || undefined,
              }),
            );
        }
        break;
      case "venue":
        if (isRecord(value)) {
          data.venue = {
            name: str(value.name, 200),
            hall: str(value.hall, 200) || undefined,
            address: str(value.address, 300),
            mapsQuery: str(value.mapsQuery, 500),
          } satisfies EventVenue;
        }
        break;
      case "eventDate":
        if (typeof value === "string" && value.length <= 40 && !Number.isNaN(Date.parse(value))) data.eventDate = value;
        break;
      case "dressCode":
        if (typeof value === "string") data.dressCode = value.slice(0, 200) || undefined;
        break;
      default:
        if (!(key in base) || typeof value !== typeof base[key]) break;
        if (typeof value === "string") data[key] = value.slice(0, MAX_TEXT);
        else if (typeof value === "number" && Number.isFinite(value)) data[key] = value;
    }
  }
  return { ...template, sampleData: data } as unknown as InvitationTemplate;
}

/** The editable part of an invitation, ready to store or send. */
export function contentOf(template: InvitationTemplate): Draft {
  return startingDraft(template);
}
