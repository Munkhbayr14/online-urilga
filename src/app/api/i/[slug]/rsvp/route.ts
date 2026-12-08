import { isRecord } from "@/lib/content";
import { noStore } from "@/lib/server/respond";
import { addRsvp, getRecord, getRsvps } from "@/lib/server/store";
import type { GuestWish } from "@/types/order";

const ATTENDANCE = new Set(["yes", "no", "maybe"]);
const MAX_WISHES = 100;

/** The wishes wall of a published invitation: anyone with the link may read it. */
export async function GET(_request: Request, ctx: RouteContext<"/api/i/[slug]/rsvp">) {
  const { slug } = await ctx.params;
  const record = await getRecord(slug);
  if (!record || record.status !== "paid") return Response.json({ error: "Урилга олдсонгүй." }, { status: 404 });

  const wishes: GuestWish[] = (await getRsvps(slug))
    .filter((answer) => answer.wish)
    .slice(-MAX_WISHES)
    .reverse()
    .map(({ name, wish, at }) => ({ name, wish, at }));
  return Response.json(wishes, { headers: noStore });
}

/** A guest's answer on a published invitation. */
export async function POST(request: Request, ctx: RouteContext<"/api/i/[slug]/rsvp">) {
  const { slug } = await ctx.params;
  const record = await getRecord(slug);
  if (!record || record.status !== "paid") return Response.json({ error: "Урилга олдсонгүй." }, { status: 404 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  if (!isRecord(body)) return Response.json({ error: "Мэдээллийг уншиж чадсангүй." }, { status: 400 });
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  const attendance = typeof body.attendance === "string" && ATTENDANCE.has(body.attendance) ? body.attendance : null;
  const guests = Math.round(Number(body.guests));
  if (!name || !attendance) return Response.json({ error: "Нэр болон ирэх эсэхээ оруулна уу." }, { status: 400 });

  const at = new Date().toISOString();
  await addRsvp(slug, {
    name,
    attendance: attendance as "yes" | "no" | "maybe",
    guests: Number.isFinite(guests) ? Math.min(Math.max(guests, 1), 20) : 1,
    wish: typeof body.wish === "string" ? body.wish.trim().slice(0, 500) : "",
    at,
  });
  return Response.json({ ok: true, at }, { status: 201 });
}
