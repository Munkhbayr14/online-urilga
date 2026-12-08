import { OrderError } from "./orders";

/** JSON error for the browser; unexpected errors are logged, never leaked. */
export function errorResponse(error: unknown): Response {
  if (error instanceof OrderError) return Response.json({ error: error.message }, { status: error.status });
  console.error("[orders]", error);
  return Response.json({ error: "Алдаа гарлаа. Дахин оролдоно уу." }, { status: 500 });
}

export const noStore = { "Cache-Control": "no-store" };
