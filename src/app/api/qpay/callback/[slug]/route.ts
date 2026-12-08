import { refreshPayment } from "@/lib/server/orders";
import { getRecord } from "@/lib/server/store";

/**
 * QPay calls this when an invoice is paid. The request itself proves nothing,
 * so it only triggers our own check against the QPay API.
 */
async function handle(ctx: RouteContext<"/api/qpay/callback/[slug]">) {
  const { slug } = await ctx.params;
  const record = await getRecord(slug);
  if (record) await refreshPayment(record, true);
  return new Response("SUCCESS", { headers: { "Content-Type": "text/plain" } });
}

export async function GET(_request: Request, ctx: RouteContext<"/api/qpay/callback/[slug]">) {
  return handle(ctx);
}

export async function POST(_request: Request, ctx: RouteContext<"/api/qpay/callback/[slug]">) {
  return handle(ctx);
}
