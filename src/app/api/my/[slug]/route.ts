import { getHostSummary } from "@/lib/server/orders";
import { errorResponse, noStore } from "@/lib/server/respond";

/** The host's own link: title and answers. Needs the X-View-Key header. */
export async function GET(request: Request, ctx: RouteContext<"/api/my/[slug]">) {
  try {
    const { slug } = await ctx.params;
    return Response.json(await getHostSummary(slug, request), { headers: noStore });
  } catch (error) {
    return errorResponse(error);
  }
}
