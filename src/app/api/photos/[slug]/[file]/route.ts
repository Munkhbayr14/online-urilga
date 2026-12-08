import { getRecord, readPhoto } from "@/lib/server/store";

/** Photos of a published invitation. File names are random and never reused, so cache forever. */
export async function GET(_request: Request, ctx: RouteContext<"/api/photos/[slug]/[file]">) {
  const { slug, file } = await ctx.params;
  const record = await getRecord(slug);
  const listed = record?.status === "paid" && [record.cover, ...record.photos].some((p) => p?.file === file);
  const bytes = listed ? await readPhoto(slug, file) : null;
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
