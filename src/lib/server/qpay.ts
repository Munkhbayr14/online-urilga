import type { BankApp } from "@/types/order";

/**
 * QPay merchant API v2 (https://developer.qpay.mn).
 *
 * Configure with QPAY_CLIENT_ID, QPAY_CLIENT_SECRET and QPAY_INVOICE_CODE
 * (from the QPay merchant contract). QPAY_BASE_URL defaults to the sandbox;
 * set it to https://merchant.qpay.mn for real payments.
 */

const config = () => ({
  baseUrl: (process.env.QPAY_BASE_URL || "https://merchant-sandbox.qpay.mn").replace(/\/+$/, ""),
  clientId: process.env.QPAY_CLIENT_ID ?? "",
  clientSecret: process.env.QPAY_CLIENT_SECRET ?? "",
  invoiceCode: process.env.QPAY_INVOICE_CODE ?? "",
});

export const isQPayConfigured = () => {
  const c = config();
  return Boolean(c.clientId && c.clientSecret && c.invoiceCode);
};

/**
 * Without a merchant account, payment is simulated, but never by accident in
 * production: there it has to be switched on with PAYMENT_DEMO=1.
 */
export const isDemoPayment = () =>
  !isQPayConfigured() && (process.env.NODE_ENV !== "production" || process.env.PAYMENT_DEMO === "1");

export class QPayError extends Error {}

let cachedToken: { value: string; expiresAt: number } | null = null;

async function accessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt - Date.now() > 60_000) return cachedToken.value;
  const { baseUrl, clientId, clientSecret } = config();
  const res = await fetch(`${baseUrl}/v2/auth/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}` },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new QPayError(`QPay auth failed (${res.status})`);
  const body = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!body.access_token) throw new QPayError("QPay auth: no token");
  // expires_in is a Unix time in seconds; treat small values as a duration just in case.
  const exp = Number(body.expires_in) || 0;
  const expiresAt = exp > 1e9 ? exp * 1000 : Date.now() + Math.max(exp, 300) * 1000;
  cachedToken = { value: body.access_token, expiresAt };
  return cachedToken.value;
}

async function call<T>(pathname: string, payload: unknown, retry = true): Promise<T> {
  const { baseUrl } = config();
  const res = await fetch(`${baseUrl}${pathname}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (res.status === 401 && retry) {
    cachedToken = null;
    return call<T>(pathname, payload, false);
  }
  if (!res.ok) throw new QPayError(`QPay ${pathname} failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
  return (await res.json()) as T;
}

export interface CreatedInvoice {
  id: string;
  qrImage: string;
  qrText: string;
  shortUrl?: string;
  banks: BankApp[];
}

export async function createInvoice(input: {
  senderInvoiceNo: string;
  description: string;
  amount: number;
  callbackUrl: string;
}): Promise<CreatedInvoice> {
  const body = await call<{
    invoice_id: string;
    qr_text: string;
    qr_image: string;
    qPay_shortUrl?: string;
    urls?: BankApp[];
  }>("/v2/invoice", {
    invoice_code: config().invoiceCode,
    sender_invoice_no: input.senderInvoiceNo,
    invoice_receiver_code: "terminal",
    invoice_description: input.description,
    amount: input.amount,
    callback_url: input.callbackUrl,
  });
  return {
    id: body.invoice_id,
    qrImage: body.qr_image,
    qrText: body.qr_text,
    shortUrl: body.qPay_shortUrl,
    banks: (body.urls ?? []).map(({ name, description, logo, link }) => ({ name, description, logo, link })),
  };
}

/** Sum of the invoice's successful payments, and the first payment's id. */
export async function checkInvoicePayment(invoiceId: string): Promise<{ paidAmount: number; paymentId?: string }> {
  const body = await call<{
    count?: number;
    paid_amount?: number;
    rows?: { payment_id?: string | number; payment_status?: string; payment_amount?: string | number }[];
  }>("/v2/payment/check", {
    object_type: "INVOICE",
    object_id: invoiceId,
    offset: { page_number: 1, page_limit: 100 },
  });
  const paidRows = (body.rows ?? []).filter((row) => row.payment_status === "PAID");
  const rowsTotal = paidRows.reduce((sum, row) => sum + (Number(row.payment_amount) || 0), 0);
  return {
    paidAmount: Math.max(Number(body.paid_amount) || 0, rowsTotal),
    paymentId: paidRows[0]?.payment_id != null ? String(paidRows[0].payment_id) : undefined,
  };
}
