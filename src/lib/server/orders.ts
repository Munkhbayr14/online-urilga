import { getTemplateById } from "@/data/templates";
import { applyDraft, contentOf, isRecord } from "@/lib/content";
import type { InvitationPhoto, InvitationTemplate } from "@/types/invitation";
import { eventTitle } from "@/lib/theme";
import type { HostSummary, OrderResponse, RsvpRecord } from "@/types/order";
import { checkInvoicePayment, createInvoice, isDemoPayment, isQPayConfigured, QPayError } from "./qpay";
import {
  coverOf,
  createRecord,
  deletePhotos,
  getRecord,
  getRsvps,
  saveRecord,
  savePhoto,
  tokenMatches,
  viewKeyMatches,
  viewKeyOf,
  type InvitationRecord,
  type StoredPhoto,
} from "./store";

/**
 * Checkout: the host's draft becomes an invitation record, QPay is asked for
 * an invoice, and once QPay confirms the payment the guest link goes live.
 * Prices always come from the server's template list, never from the browser.
 */

export const MAX_PHOTOS = 12;
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const MAX_BODY_BYTES = (MAX_PHOTOS + 1) * MAX_PHOTO_BYTES + 512 * 1024;

export class OrderError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const PAYMENT_DOWN = "Төлбөрийн системтэй холбогдож чадсангүй. Түр хүлээгээд дахин оролдоно уу.";

function assertPaymentAvailable() {
  if (!isQPayConfigured() && !isDemoPayment()) {
    throw new OrderError("Төлбөрийн тохиргоо хийгдээгүй байна. Түр хүлээгээд дахин оролдоно уу.", 503);
  }
}

/* ------------------------------ submissions ------------------------------ */

interface Submission {
  template: InvitationTemplate;
  content: Record<string, unknown>;
  /** null: keep the photos already published. */
  photos: Upload[] | null;
  /** A new front photo, null to have none, undefined to leave it as it is. */
  cover: Upload | null | undefined;
}

interface Upload {
  bytes: Uint8Array;
  width: number;
  height: number;
}

const isJpeg = (bytes: Uint8Array) => bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

const dimension = (value: unknown) => {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n >= 1 && n <= 10_000 ? n : 1200;
};

/**
 * multipart/form-data with
 *   data   JSON { templateId, content, photoMode: "replace" | "keep", photoSizes: [{width, height}],
 *                 coverMode: "replace" | "none" | "keep", coverSize: {width, height} }
 *   photo  JPEG gallery files, in album order
 *   cover  JPEG, with coverMode "replace"
 */
async function readSubmission(request: Request): Promise<Submission> {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY_BYTES) throw new OrderError("Илгээж буй мэдээлэл хэт том байна.", 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new OrderError("Мэдээллийг уншиж чадсангүй.", 400);
  }

  let data: unknown;
  try {
    data = JSON.parse(String(form.get("data") ?? ""));
  } catch {
    throw new OrderError("Мэдээллийг уншиж чадсангүй.", 400);
  }
  if (!isRecord(data) || typeof data.templateId !== "string") throw new OrderError("Загвар олдсонгүй.", 400);
  const template = getTemplateById(data.templateId);
  if (!template) throw new OrderError("Загвар олдсонгүй.", 400);

  // Sanitize: keep only fields this category has, with the right types.
  const content = contentOf(applyDraft(template, data.content));

  const read = async (file: File, size: unknown): Promise<Upload> => {
    if (file.size > MAX_PHOTO_BYTES) throw new OrderError("Зургийн хэмжээ хэт том байна.", 413);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!isJpeg(bytes)) throw new OrderError("Зөвхөн JPG зураг хүлээн авна.", 400);
    const { width, height } = isRecord(size) ? size : {};
    return { bytes, width: dimension(width), height: dimension(height) };
  };

  let cover: Submission["cover"];
  if (data.coverMode === "none") cover = null;
  else if (data.coverMode === "replace") {
    const file = form.get("cover");
    if (!(file instanceof File)) throw new OrderError("Нүүр зураг ирсэнгүй.", 400);
    cover = await read(file, data.coverSize);
  }

  if (data.photoMode === "keep") return { template, content, photos: null, cover };

  const files = form.getAll("photo").filter((f): f is File => f instanceof File);
  if (files.length > MAX_PHOTOS) throw new OrderError(`${MAX_PHOTOS}-аас олон зураг оруулах боломжгүй.`, 400);
  const sizes = Array.isArray(data.photoSizes) ? data.photoSizes : [];
  const photos = [];
  for (const [i, file] of files.entries()) photos.push(await read(file, sizes[i]));
  return { template, content, photos, cover };
}

async function storePhotos(slug: string, photos: Upload[]): Promise<StoredPhoto[]> {
  const stored: StoredPhoto[] = [];
  for (const photo of photos) {
    stored.push({ file: await savePhoto(slug, photo.bytes), width: photo.width, height: photo.height });
  }
  return stored;
}

const photoUrl = (slug: string, photo: StoredPhoto) => `/api/photos/${slug}/${photo.file}`;

/* -------------------------------- payment -------------------------------- */

function callbackUrl(request: Request, slug: string) {
  const origin = (process.env.PUBLIC_BASE_URL || new URL(request.url).origin).replace(/\/+$/, "");
  return `${origin}/api/qpay/callback/${slug}`;
}

/** Makes sure an unpaid record has a QPay invoice for its current amount. */
async function ensureInvoice(record: InvitationRecord, request: Request): Promise<void> {
  if (record.status === "paid" || !isQPayConfigured()) return;
  if (record.invoice && record.invoice.amount === record.amount) return;
  try {
    const template = getTemplateById(record.templateId);
    const invoice = await createInvoice({
      senderInvoiceNo: `${record.slug}${Date.now().toString(36)}`,
      description: `Онлайн Урилга: ${template?.name ?? "цахим урилга"}`,
      amount: record.amount,
      callbackUrl: callbackUrl(request, record.slug),
    });
    record.invoice = { ...invoice, amount: record.amount, createdAt: new Date().toISOString() };
    await saveRecord(record);
  } catch (error) {
    console.error("[qpay] invoice", error);
    throw new OrderError(PAYMENT_DOWN, 502);
  }
}

const lastCheck = new Map<string, number>();

/** Asks QPay whether the invoice is paid. Throttled per invitation unless `force`. */
export async function refreshPayment(record: InvitationRecord, force = false): Promise<InvitationRecord> {
  if (record.status === "paid" || !record.invoice || !isQPayConfigured()) return record;
  const now = Date.now();
  if (!force && now - (lastCheck.get(record.slug) ?? 0) < 2500) return record;
  lastCheck.set(record.slug, now);
  try {
    const { paidAmount, paymentId } = await checkInvoicePayment(record.invoice.id);
    if (paidAmount >= record.invoice.amount && paidAmount >= record.amount) {
      record.status = "paid";
      record.paidAt = new Date().toISOString();
      record.paymentId = paymentId;
      record.invoice = null;
      await saveRecord(record);
    }
  } catch (error) {
    // Polling simply tries again; log for the operator.
    if (error instanceof QPayError) console.error("[qpay] check", error.message);
    else throw error;
  }
  return record;
}

function titleOf(record: InvitationRecord): string {
  const base = getTemplateById(record.templateId);
  return base ? eventTitle(applyDraft(base, record.content)) : "Урилга";
}

export function toResponse(record: InvitationRecord, editToken?: string): OrderResponse {
  return {
    title: titleOf(record),
    viewKey: viewKeyOf(record),
    slug: record.slug,
    status: record.status,
    amount: record.amount,
    path: `/i/${record.slug}`,
    photoCount: record.photos.length,
    coverUrl: (() => {
      const cover = coverOf(record);
      return cover ? photoUrl(record.slug, cover) : undefined;
    })(),
    invoice:
      record.status === "pending" && record.invoice
        ? {
            qrImage: record.invoice.qrImage,
            qrText: record.invoice.qrText,
            shortUrl: record.invoice.shortUrl,
            banks: record.invoice.banks,
          }
        : null,
    demo: isDemoPayment(),
    editToken,
  };
}

/* -------------------------------- actions -------------------------------- */

export async function createOrder(request: Request): Promise<OrderResponse> {
  assertPaymentAvailable();
  const submission = await readSubmission(request);
  const { record, editToken } = await createRecord({
    templateId: submission.template.id,
    content: submission.content,
    amount: submission.template.price,
  });
  if (submission.photos?.length) record.photos = await storePhotos(record.slug, submission.photos);
  if (submission.cover !== undefined) {
    record.cover = submission.cover ? (await storePhotos(record.slug, [submission.cover]))[0] : null;
  }
  await saveRecord(record);
  // The record exists even if QPay is down: the browser keeps its token and retries.
  try {
    await ensureInvoice(record, request);
  } catch (error) {
    if (error instanceof OrderError) return { ...toResponse(record, editToken), invoice: null };
    throw error;
  }
  return toResponse(record, editToken);
}

async function authorized(slug: string, request: Request): Promise<InvitationRecord> {
  const record = await getRecord(slug);
  if (!record || !tokenMatches(record, request.headers.get("x-edit-token"))) {
    throw new OrderError("Урилга олдсонгүй.", 404);
  }
  return record;
}

export async function getOrder(slug: string, request: Request): Promise<OrderResponse> {
  const record = await refreshPayment(await authorized(slug, request));
  if (record.status === "pending") {
    assertPaymentAvailable();
    await ensureInvoice(record, request);
  }
  return toResponse(record);
}

/** New text and photos for an invitation, paid or not. Paid ones stay free to edit. */
export async function updateOrder(slug: string, request: Request): Promise<OrderResponse> {
  const record = await refreshPayment(await authorized(slug, request), true);
  const submission = await readSubmission(request);

  if (submission.template.id !== record.templateId) {
    if (record.status === "paid" && submission.template.price > record.amount) {
      throw new OrderError("Илүү үнэтэй загвар руу шилжих бол шинээр захиална уу.", 409);
    }
    if (record.status === "pending") record.amount = submission.template.price;
    record.templateId = submission.template.id;
  }
  record.content = submission.content;
  if (submission.photos) {
    const old = record.photos.map((p) => p.file);
    record.photos = await storePhotos(record.slug, submission.photos);
    await deletePhotos(record.slug, old);
  }
  if (submission.cover !== undefined) {
    const old = record.cover?.file;
    record.cover = submission.cover ? (await storePhotos(record.slug, [submission.cover]))[0] : null;
    if (old) await deletePhotos(record.slug, [old]);
  }
  record.updatedAt = new Date().toISOString();
  await saveRecord(record);

  if (record.status === "pending") {
    assertPaymentAvailable();
    await ensureInvoice(record, request);
  }
  return toResponse(record);
}

export async function simulatePayment(slug: string, request: Request): Promise<OrderResponse> {
  if (!isDemoPayment()) throw new OrderError("Туршилтын төлбөр идэвхгүй байна.", 403);
  const record = await authorized(slug, request);
  if (record.status !== "paid") {
    record.status = "paid";
    record.paidAt = new Date().toISOString();
    record.paymentId = "demo";
    record.invoice = null;
    await saveRecord(record);
  }
  return toResponse(record);
}

/** The guests' answers, newest first, for the host holding the edit token. */
export async function listRsvps(slug: string, request: Request): Promise<RsvpRecord[]> {
  await authorized(slug, request);
  return (await getRsvps(slug)).reverse();
}

/** Everything behind the host's own link (the X-View-Key header), read only. */
export async function getHostSummary(slug: string, request: Request): Promise<HostSummary> {
  const record = await getRecord(slug);
  if (!record || !viewKeyMatches(record, request.headers.get("x-view-key"))) {
    throw new OrderError("Урилга олдсонгүй.", 404);
  }
  return {
    title: titleOf(record),
    path: `/i/${record.slug}`,
    status: record.status,
    answers: (await getRsvps(slug)).reverse(),
  };
}

/* ------------------------------ guest view ------------------------------- */

export interface PublishedInvitation {
  template: InvitationTemplate;
  cover?: InvitationPhoto;
  photos: InvitationPhoto[];
}

/** A paid invitation, ready to render for guests; null for anything else. */
export async function getPublishedInvitation(slug: string): Promise<PublishedInvitation | null> {
  const record = await getRecord(slug);
  if (!record || record.status !== "paid") return null;
  const base = getTemplateById(record.templateId);
  if (!base) return null;
  const toPhoto = (p: StoredPhoto, name: string): InvitationPhoto => ({
    id: p.file,
    url: photoUrl(record.slug, p),
    width: p.width,
    height: p.height,
    name,
  });
  const cover = coverOf(record);
  return {
    template: applyDraft(base, record.content),
    cover: cover ? toPhoto(cover, "0") : undefined,
    photos: record.photos.map((p, i) => toPhoto(p, `${i + 1}`)),
  };
}
