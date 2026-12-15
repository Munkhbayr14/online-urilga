import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { BankApp, OrderStatus, RsvpRecord } from "@/types/order";

/**
 * Where invitations live: records and answers in Cloudflare D1 (binding `DB`),
 * photos in Cloudflare R2 (binding `MEDIA`). See wrangler.jsonc and migrations/.
 * The rest of the app only uses the functions exported here.
 */

const env = async () => (await getCloudflareContext({ async: true })).env;

export interface StoredPhoto {
  file: string;
  width: number;
  height: number;
}

export interface StoredInvoice {
  id: string;
  qrImage: string;
  qrText: string;
  shortUrl?: string;
  banks: BankApp[];
  /** The amount this invoice was issued for (the template may change while unpaid). */
  amount: number;
  createdAt: string;
}

export interface InvitationRecord {
  slug: string;
  editTokenHash: string;
  templateId: string;
  /** Sanitized host text (see `applyDraft`). */
  content: Record<string, unknown>;
  photos: StoredPhoto[];
  /** The front photo. null: none. Unset (older records): the first of `photos` doubles as it. */
  cover?: StoredPhoto | null;
  amount: number;
  status: OrderStatus;
  invoice: StoredInvoice | null;
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
  paymentId?: string;
}

/** 10 characters of lowercase letters and digits, without look-alikes (0/o, 1/l/i). */
const SLUG_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
export const SLUG_PATTERN = /^[2-9a-hjkmnp-z]{10}$/;
const PHOTO_PATTERN = /^[a-f0-9]{16}\.jpg$/;

function newSlug(): string {
  const bytes = randomBytes(10);
  return Array.from(bytes, (b) => SLUG_ALPHABET[b % SLUG_ALPHABET.length]).join("");
}

const hashToken = (token: string) => createHash("sha256").update(token).digest();

export function tokenMatches(record: InvitationRecord, token: string | null): boolean {
  if (!token || token.length > 200) return false;
  const expected = Buffer.from(record.editTokenHash, "hex");
  const given = hashToken(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function getRecord(slug: string): Promise<InvitationRecord | null> {
  if (!SLUG_PATTERN.test(slug)) return null;
  const { DB } = await env();
  const row = await DB.prepare("SELECT data FROM invitations WHERE slug = ?").bind(slug).first<{ data: string }>();
  return row ? (JSON.parse(row.data) as InvitationRecord) : null;
}

export async function saveRecord(record: InvitationRecord): Promise<void> {
  const { DB } = await env();
  await DB.prepare(
    "INSERT INTO invitations (slug, data, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(slug) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at",
  )
    .bind(record.slug, JSON.stringify(record), new Date().toISOString())
    .run();
}

export async function createRecord(
  fields: Pick<InvitationRecord, "templateId" | "content" | "amount">,
): Promise<{ record: InvitationRecord; editToken: string }> {
  let slug = newSlug();
  while (await getRecord(slug)) slug = newSlug();
  const editToken = randomBytes(24).toString("base64url");
  const now = new Date().toISOString();
  const record: InvitationRecord = {
    ...fields,
    slug,
    editTokenHash: hashToken(editToken).toString("hex"),
    photos: [],
    status: "pending",
    invoice: null,
    createdAt: now,
    updatedAt: now,
  };
  await saveRecord(record);
  return { record, editToken };
}

/** Derived from the edit token's hash, so it opens the answers but can never edit. */
export const viewKeyOf = (record: InvitationRecord) =>
  createHash("sha256").update(`view:${record.editTokenHash}`).digest("base64url");

export function viewKeyMatches(record: InvitationRecord, key: string | null): boolean {
  const expected = Buffer.from(viewKeyOf(record));
  const given = Buffer.from(key ?? "");
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/* --------------------------------- photos -------------------------------- */

const photoKey = (slug: string, file: string) => `photos/${slug}/${file}`;

export async function savePhoto(slug: string, bytes: Uint8Array): Promise<string> {
  const file = `${randomBytes(8).toString("hex")}.jpg`;
  const { MEDIA } = await env();
  await MEDIA.put(photoKey(slug, file), bytes, { httpMetadata: { contentType: "image/jpeg" } });
  return file;
}

export async function deletePhotos(slug: string, files: string[]): Promise<void> {
  const keys = files.filter((f) => PHOTO_PATTERN.test(f)).map((f) => photoKey(slug, f));
  if (keys.length === 0) return;
  const { MEDIA } = await env();
  await MEDIA.delete(keys);
}

export async function readPhoto(slug: string, file: string): Promise<ArrayBuffer | null> {
  if (!SLUG_PATTERN.test(slug) || !PHOTO_PATTERN.test(file)) return null;
  const { MEDIA } = await env();
  const object = await MEDIA.get(photoKey(slug, file));
  return object ? object.arrayBuffer() : null;
}

/* --------------------------------- Music --------------------------------- */

/**
 * A song from the music list, stored in R2 as `audio/<file>` (the MP3s are not in
 * the public repo). `range` passes the browser's Range header through, so only the
 * requested bytes are read. Null when the file is missing or the range can't be met.
 */
export async function readAudio(file: string, range: Headers): Promise<R2ObjectBody | null> {
  const { MEDIA } = await env();
  try {
    const object = await MEDIA.get(`audio/${file}`, { range });
    return object && "body" in object ? object : null;
  } catch {
    return null;
  }
}

/* --------------------------------- RSVPs --------------------------------- */

/** Every answer so far, oldest first. */
export async function getRsvps(slug: string): Promise<RsvpRecord[]> {
  if (!SLUG_PATTERN.test(slug)) return [];
  const { DB } = await env();
  const { results } = await DB.prepare("SELECT data FROM rsvps WHERE slug = ? ORDER BY id").bind(slug).all<{ data: string }>();
  return results.map((row) => JSON.parse(row.data) as RsvpRecord);
}

/** One row per answer, so guests answering at the same moment never overwrite each other. */
export async function addRsvp(slug: string, rsvp: RsvpRecord): Promise<void> {
  const { DB } = await env();
  await DB.prepare("INSERT INTO rsvps (slug, data) VALUES (?, ?)").bind(slug, JSON.stringify(rsvp)).run();
}

/** The photo on the front of the invitation, whichever way the record stores it. */
export const coverOf = (record: InvitationRecord): StoredPhoto | null =>
  record.cover === undefined ? (record.photos[0] ?? null) : record.cover;
