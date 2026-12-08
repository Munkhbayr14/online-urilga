import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { BankApp, OrderStatus, RsvpRecord } from "@/types/order";

/**
 * Invitation records on the local disk (`.data/`, or DATA_DIR).
 *
 * Fine for one server and for testing. Before running several instances or on
 * a serverless host, swap this module for a database + object storage: the
 * rest of the app only uses the functions exported here.
 */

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

const ROOT = process.env.DATA_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), ".data");
const INVITATIONS = path.join(ROOT, "invitations");
const PHOTOS = path.join(ROOT, "photos");
const RSVPS = path.join(ROOT, "rsvps");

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

const recordPath = (slug: string) => path.join(INVITATIONS, `${slug}.json`);

/** Write to a temp file and rename, so a crash never leaves half a record. */
async function writeAtomic(file: string, data: string | Uint8Array) {
  await mkdir(path.dirname(file), { recursive: true });
  const tmp = `${file}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile(tmp, data);
  await rename(tmp, file);
}

export async function getRecord(slug: string): Promise<InvitationRecord | null> {
  if (!SLUG_PATTERN.test(slug)) return null;
  try {
    return JSON.parse(await readFile(recordPath(slug), "utf8")) as InvitationRecord;
  } catch {
    return null;
  }
}

export async function saveRecord(record: InvitationRecord): Promise<void> {
  await writeAtomic(recordPath(record.slug), JSON.stringify(record));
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

export async function savePhoto(slug: string, bytes: Uint8Array): Promise<string> {
  const file = `${randomBytes(8).toString("hex")}.jpg`;
  await writeAtomic(path.join(PHOTOS, slug, file), bytes);
  return file;
}

export async function deletePhotos(slug: string, files: string[]): Promise<void> {
  await Promise.all(
    files.filter((f) => PHOTO_PATTERN.test(f)).map((f) => rm(path.join(PHOTOS, slug, f), { force: true })),
  );
}

export async function readPhoto(slug: string, file: string): Promise<Buffer | null> {
  if (!SLUG_PATTERN.test(slug) || !PHOTO_PATTERN.test(file)) return null;
  try {
    return await readFile(path.join(PHOTOS, slug, file));
  } catch {
    return null;
  }
}

/* --------------------------------- RSVPs --------------------------------- */

const rsvpPath = (slug: string) => path.join(RSVPS, `${slug}.json`);

/** Every answer so far, oldest first. */
export async function getRsvps(slug: string): Promise<RsvpRecord[]> {
  if (!SLUG_PATTERN.test(slug)) return [];
  try {
    return JSON.parse(await readFile(rsvpPath(slug), "utf8")) as RsvpRecord[];
  } catch (error) {
    // No answers yet. Anything else must not pass for an empty list, or the next write would erase it.
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

/** Pending write per invitation, so guests answering at the same moment don't overwrite each other. */
const rsvpQueue = new Map<string, Promise<unknown>>();

export function addRsvp(slug: string, rsvp: RsvpRecord): Promise<void> {
  const write = (rsvpQueue.get(slug) ?? Promise.resolve())
    .catch(() => {})
    .then(async () => writeAtomic(rsvpPath(slug), JSON.stringify([...(await getRsvps(slug)), rsvp])));
  rsvpQueue.set(slug, write);
  return write;
}

/** The photo on the front of the invitation, whichever way the record stores it. */
export const coverOf = (record: InvitationRecord): StoredPhoto | null =>
  record.cover === undefined ? (record.photos[0] ?? null) : record.cover;
