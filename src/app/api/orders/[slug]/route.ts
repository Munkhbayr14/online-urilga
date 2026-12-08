import { getOrder, updateOrder } from "@/lib/server/orders";
import { errorResponse, noStore } from "@/lib/server/respond";

/** Payment status (polled while the QR is on screen). Needs the X-Edit-Token header. */
export async function GET(request: Request, ctx: RouteContext<"/api/orders/[slug]">) {
  try {
    const { slug } = await ctx.params;
    return Response.json(await getOrder(slug, request), { headers: noStore });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Replace the text (and optionally the photos). Paid invitations update for free. */
export async function PUT(request: Request, ctx: RouteContext<"/api/orders/[slug]">) {
  try {
    const { slug } = await ctx.params;
    return Response.json(await updateOrder(slug, request), { headers: noStore });
  } catch (error) {
    return errorResponse(error);
  }
}
