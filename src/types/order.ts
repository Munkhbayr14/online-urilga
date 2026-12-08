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
  /** The published front photo, if any. */
  coverUrl?: string;
  /** Present while unpaid. */
  invoice: CheckoutInvoice | null;
  /** No QPay merchant configured: payment is simulated (development only). */
  demo: boolean;
  /** Whose invitation it is, e.g. "Номин & Тэмүүлэн — Хурим". */
  title: string;
  /** Opens the answers only (the host's own link); it cannot change anything. */
  viewKey: string;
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

/** What the host's answers page shows. */
export interface HostSummary {
  title: string;
  /** Path of the guest page. */
  path: string;
  status: OrderStatus;
  answers: RsvpRecord[];
}

export interface OrderError {
  error: string;
}
