/**
 * Core domain types for "Онлайн Урилга".
 *
 * A template is always tied to exactly one category, and its `sampleData`
 * shape is determined by that category (see `SampleDataByCategory`). This
 * lets the canvas narrow on `template.categoryId` and get the correct
 * event-specific fields with full type safety.
 */

import type { OrnamentKey } from "@/lib/ornaments";

export type CategoryId = "wedding" | "new-year" | "birthday" | "haircut" | "housewarming";

export type FontFamilyKey = "serif" | "sans" | "display";

/** Extra typefaces a template can swap in for the app-wide serif/sans/display ones (see TYPEFACES in lib/theme). */
export type TypefaceKey = "playfair" | "montserrat" | "comfortaa" | "nunito" | "lora" | "onest";

/**
 * Faint pattern repeated behind the hero, envelope and cards. Weddings and the
 * haircut use Mongolian ornaments (see src/lib/ornaments.ts), the rest simple shapes.
 */
export type MotifKey = "none" | "dots" | "stars" | "confetti" | OrnamentKey;

/** Something drifting down over the whole invitation, in the template's colours. */
export interface FallingEffect {
  kind: "snow" | "roses" | "confetti" | "balloons";
  /** Fill colours, picked at random per flake/rose. */
  colors: string[];
}

/** Own structure for a template's hero, countdown and schedule (each category has its own set). */
export type NewYearLayout = "midnight" | "ticket" | "editorial";
export type WeddingLayout = "classic" | "starlit" | "hadag";
export type BirthdayLayout = "candle" | "neon" | "jubilee";
export type HaircutLayout = "heritage" | "party" | "steppe";
export type HousewarmingLayout = "keys" | "window" | "hearth";
export type InvitationLayout = NewYearLayout | WeddingLayout | BirthdayLayout | HaircutLayout | HousewarmingLayout;

export type TemplateBadge = "Эрэлттэй" | "Шинэ" | "Уламжлалт" | "Тансаг" | "Хөгжилтэй";

export interface EventCategory {
  id: CategoryId;
  /** Tab label, e.g. "Хурим" */
  name: string;
  /** One-line description shown in the preview drawer. */
  description: string;
}

/** All colours are 6-digit hex strings (#RRGGBB). */
export interface TemplateTheme {
  bgPrimary: string;
  bgSecondary: string;
  textPrimary: string;
  textSecondary: string;
  accentColor: string;
  envelopeColor: string;
  waxSealColor: string;
  fontFamily: FontFamilyKey;
  /** Replaces the default typeface behind `font-serif` / `font-sans` / `font-display` on this invitation. */
  typefaces?: Partial<Record<FontFamilyKey, TypefaceKey>>;
  motif: MotifKey;
  falling?: FallingEffect;
  layout?: InvitationLayout;
}

export interface EventVenue {
  name: string;
  hall?: string;
  address: string;
  /** Free-text query used to build the Google Maps link. */
  mapsQuery: string;
}

export interface ScheduleItem {
  /** Stable key for host-edited items (sample items have none). */
  id?: string;
  /** 24h local time, e.g. "17:00" */
  time: string;
  title: string;
  description?: string;
}

/** Fields every invitation has, regardless of event type. */
export interface BaseSampleData {
  /** Small line above the headline, e.g. "Хуримын ёслолын урилга" */
  eyebrow: string;
  /** Main invitation paragraph. */
  message: string;
  /** Who is inviting, e.g. "Хоёр талын эцэг эх" */
  hosts: string;
  /** ISO 8601 with Ulaanbaatar offset, e.g. "2027-06-19T17:00:00+08:00" */
  eventDate: string;
  venue: EventVenue;
  schedule: ScheduleItem[];
  dressCode?: string;
  /** ISO date (YYYY-MM-DD) – last day to RSVP. */
  rsvpDeadline: string;
  /** 1–4 characters embossed on the wax seal. */
  monogram: string;
  /** The track that plays (see src/data/music.ts); both empty for a silent invitation. */
  mp3Url: string;
  musicTitle: string;
  /** The host's choice: a track id or "none". Unset keeps the design's own track. */
  musicId?: string;
}

export interface WeddingSampleData extends BaseSampleData {
  bride: string;
  groom: string;
  quote: string;
}

export interface NewYearSampleData extends BaseSampleData {
  organization: string;
  galaTitle: string;
  year: number;
}

export interface BirthdaySampleData extends BaseSampleData {
  celebrant: string;
  age: number;
  celebrationTitle: string;
}

export interface HaircutSampleData extends BaseSampleData {
  childName: string;
  /** e.g. "3 нас" */
  childAge: string;
  father: string;
  mother: string;
  /** Traditional blessing (ерөөл). Lines separated by "\n". */
  blessing: string;
}

export interface HousewarmingSampleData extends BaseSampleData {
  /** The household that moved in, e.g. "Ганболдынхон". */
  family: string;
  /** Blessing (ерөөл) for the new home. Lines separated by "\n". */
  blessing: string;
}

export interface SampleDataByCategory {
  wedding: WeddingSampleData;
  "new-year": NewYearSampleData;
  birthday: BirthdaySampleData;
  haircut: HaircutSampleData;
  housewarming: HousewarmingSampleData;
}

interface TemplateBase {
  id: string;
  name: string;
  badge: TemplateBadge;
  /** Mock price in MNT – placeholder until QPay checkout is wired up. */
  price: number;
  theme: TemplateTheme;
}

/** Discriminated union: `categoryId` decides the `sampleData` shape. */
export type InvitationTemplate = {
  [K in CategoryId]: TemplateBase & { categoryId: K; sampleData: SampleDataByCategory[K] };
}[CategoryId];

export type TemplateOf<K extends CategoryId> = Extract<InvitationTemplate, { categoryId: K }>;

/**
 * A photo the host added to their invitation. In Phase 1 photos never leave
 * the device: `url` is a local object URL of a resized JPEG.
 */
export interface InvitationPhoto {
  id: string;
  url: string;
  width: number;
  height: number;
  name: string;
}

/** Groups of the host's invitation editor. */
export type EditorSection = "main" | "when" | "schedule" | "message" | "music";
