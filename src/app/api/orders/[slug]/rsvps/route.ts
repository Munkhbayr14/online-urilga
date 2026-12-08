import { listRsvps } from "@/lib/server/orders";
import { errorResponse, noStore } from "@/lib/server/respond";

/** The guests' answers. Host only: needs the X-Edit-Token header. */
export async function GET(request: Request, ctx: RouteContext<"/api/orders/[slug]/rsvps">) {
  try {
    const { slug } = await ctx.params;
    return Response.json(await listRsvps(slug, request), { headers: noStore });
  } catch (error) {
    return errorResponse(error);
  }
}
