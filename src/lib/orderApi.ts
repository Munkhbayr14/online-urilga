import { contentOf } from "@/lib/content";
import type { InvitationPhoto, InvitationTemplate } from "@/types/invitation";
import type { HostSummary, OrderResponse, RsvpRecord } from "@/types/order";

/** Browser side of the checkout API (see src/app/api/orders). */

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function parse<T>(res: Response): Promise<T> {
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      body && typeof body === "object" && "error" in body && typeof body.error === "string"
        ? body.error
        : "Алдаа гарлаа. Дахин оролдоно уу.";
    throw new ApiError(message, res.status);
  }
  // A body that could not be read (the request was aborted midway) is a failure, not an empty answer.
  if (body === null) throw new ApiError("Алдаа гарлаа. Дахин оролдоно уу.", 0);
  return body as T;
}

async function request<T = OrderResponse>(url: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { cache: "no-store", ...init });
  } catch {
    throw new ApiError("Интернэт холболтоо шалгаад дахин оролдоно уу.", 0);
  }
  return parse<T>(res);
}

/** A new front photo, null to publish none, undefined to keep the published one. */
type Cover = InvitationPhoto | null | undefined;

/**
 * The invitation as multipart form data. With `keepPhotos` the server keeps the
 * photos it already has (this device's album is empty after a reload).
 */
async function buildForm(template: InvitationTemplate, photos: InvitationPhoto[], keepPhotos: boolean, cover: Cover) {
  const form = new FormData();
  form.set(
    "data",
    JSON.stringify({
      templateId: template.id,
      content: contentOf(template),
      photoMode: keepPhotos ? "keep" : "replace",
      photoSizes: photos.map(({ width, height }) => ({ width, height })),
      coverMode: cover === undefined ? "keep" : cover === null ? "none" : "replace",
      coverSize: cover ? { width: cover.width, height: cover.height } : undefined,
    }),
  );
  if (cover) form.append("cover", await fetch(cover.url).then((r) => r.blob()), "cover.jpg");
  if (!keepPhotos) {
    for (const [i, photo] of photos.entries()) {
      // Local object URLs of the already resized JPEGs.
      const blob = await fetch(photo.url).then((r) => r.blob());
      form.append("photo", blob, `${i + 1}.jpg`);
    }
  }
  return form;
}

const tokenHeader = (token: string) => ({ "X-Edit-Token": token });

export async function createOrder(template: InvitationTemplate, photos: InvitationPhoto[], cover: Cover) {
  return request("/api/orders", { method: "POST", body: await buildForm(template, photos, false, cover ?? null) });
}

export async function updateOrder(
  slug: string,
  token: string,
  template: InvitationTemplate,
  photos: InvitationPhoto[],
  keepPhotos: boolean,
  cover: Cover,
) {
  return request(`/api/orders/${slug}`, {
    method: "PUT",
    headers: tokenHeader(token),
    body: await buildForm(template, photos, keepPhotos, cover),
  });
}

export function fetchOrder(slug: string, token: string, signal?: AbortSignal) {
  return request(`/api/orders/${slug}`, { headers: tokenHeader(token), signal });
}

export function simulatePayment(slug: string, token: string) {
  return request(`/api/orders/${slug}/demo-pay`, { method: "POST", headers: tokenHeader(token) });
}

export function fetchRsvps(slug: string, token: string, signal?: AbortSignal) {
  return request<RsvpRecord[]>(`/api/orders/${slug}/rsvps`, { headers: tokenHeader(token), signal });
}

export function fetchHostSummary(slug: string, viewKey: string, signal?: AbortSignal) {
  return request<HostSummary>(`/api/my/${slug}`, { headers: { "X-View-Key": viewKey }, signal });
}
