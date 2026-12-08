/** Shapes shared by the checkout API and the browser. */

export type OrderStatus = "pending" | "paid";

export interface BankApp {
  name: string;
  description: string;
  logo: string;
  /** Deep link that opens the bank app with the invoice. */
  link: string;
}

export interface CheckoutInvoice {
  /** PNG, base64 (no data: prefix). */
  qrImage: string;
  qrText: string;
  shortUrl?: string;
  banks: BankApp[];
}

export interface OrderResponse {
  slug: string;
  status: OrderStatus;
  amount: number;
  /** Path of the guest page, e.g. "/i/k3m9x2qp7d". */
  path: string;
  photoCount: number;
  /** Present while unpaid. */
  invoice: CheckoutInvoice | null;
  /** No QPay merchant configured: payment is simulated (development only). */
  demo: boolean;
  /** Only on creation: the secret that lets this device update the invitation. */
  editToken?: string;
}

/** One guest's answer on a published invitation; only the host can list them. */
export interface RsvpRecord {
  name: string;
  attendance: "yes" | "no" | "maybe";
  guests: number;
  wish: string;
  at: string;
}

/** What other guests may see of an answer: never the attendance or head count. */
export type GuestWish = Pick<RsvpRecord, "name" | "wish" | "at">;

export interface OrderError {
  error: string;
}
