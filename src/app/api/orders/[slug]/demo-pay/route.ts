import { simulatePayment } from "@/lib/server/orders";
import { errorResponse, noStore } from "@/lib/server/respond";

/** Development only (no QPay merchant configured): mark the invitation as paid. */
export async function POST(request: Request, ctx: RouteContext<"/api/orders/[slug]/demo-pay">) {
  try {
    const { slug } = await ctx.params;
    return Response.json(await simulatePayment(slug, request), { headers: noStore });
  } catch (error) {
    return errorResponse(error);
  }
}
