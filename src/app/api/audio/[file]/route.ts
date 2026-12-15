import { musicTracks } from "@/data/music";
import { readAudio } from "@/lib/server/store";

const FILES = new Set(musicTracks.map((track) => track.url.split("/").pop()));

/**
 * The songs of the music list, from R2. Supports Range requests: Safari will
 * not play audio without them, and seeking only fetches the part it needs.
 */
export async function GET(request: Request, ctx: RouteContext<"/api/audio/[file]">) {
  const { file } = await ctx.params;
  if (!FILES.has(file)) return new Response("Not found", { status: 404 });

  const object = await readAudio(file, request.headers);
  if (!object) {
    // `next dev` uses an empty local bucket: play the copy in public/audio.
    if (process.env.NODE_ENV === "development") {
      return Response.redirect(new URL(`/audio/${encodeURIComponent(file)}`, request.url), 307);
    }
    return new Response("Not found", { status: request.headers.has("range") ? 416 : 404 });
  }

  const headers = new Headers({
    "Content-Type": "audio/mpeg",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=86400",
    ETag: object.httpEtag,
    "X-Content-Type-Options": "nosniff",
  });

  const { size, range } = object;
  if (!request.headers.has("range") || !range) {
    headers.set("Content-Length", String(size));
    return new Response(object.body, { headers });
  }

  // Deployed R2 fills every key of the range, the unused ones with undefined
  // (`{ offset, length, suffix: undefined }`), so test the values, not the keys.
  const { offset, length: count, suffix } = range as { offset?: number; length?: number; suffix?: number };
  let start: number;
  let length: number;
  if (typeof suffix === "number") {
    length = Math.min(suffix, size);
    start = size - length;
  } else {
    start = typeof offset === "number" ? offset : 0;
    length = Math.min(typeof count === "number" ? count : size - start, size - start);
  }
  headers.set("Content-Range", `bytes ${start}-${start + length - 1}/${size}`);
  headers.set("Content-Length", String(length));
  return new Response(object.body, { status: 206, headers });
}
