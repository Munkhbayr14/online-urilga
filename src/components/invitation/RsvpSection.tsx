"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, CircleCheck, Heart, Loader2, Send, X } from "lucide-react";
import { useEffect, useId, useState, type FormEvent } from "react";
import { formatIsoDay } from "@/lib/date";
import type { GuestWish } from "@/types/order";
import { RevealSection, SectionHeading, Surface } from "./primitives";

type Attendance = "yes" | "no";

const sameWish = (a: GuestWish, b: GuestWish) => a.at === b.at && a.name === b.name;

const fieldClass =
  "w-full rounded-2xl border border-(--inv-line) bg-(--inv-bg) px-4 py-3 text-(--inv-fg) placeholder:text-(--inv-fg-2)/70 transition focus:border-(--inv-accent) focus:outline-none focus:ring-4 focus:ring-(--inv-accent)/20";

/**
 * RSVP + wishes form. On a published invitation answers go to `endpoint`, which
 * also serves everyone's wishes; in the showcase they stay in local state so the
 * flow can be tried.
 */
export function RsvpSection({
  rsvpDeadline,
  headingFont,
  endpoint,
}: {
  rsvpDeadline: string;
  headingFont: string;
  endpoint?: string;
}) {
  const uid = useId();
  const [name, setName] = useState("");
  const [attendance, setAttendance] = useState<Attendance>("yes");
  const [guests, setGuests] = useState(1);
  const [wish, setWish] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [wishes, setWishes] = useState<GuestWish[]>([]);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    if (!endpoint) return;
    const controller = new AbortController();
    fetch(endpoint, { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<GuestWish[]>) : Promise.reject(new Error(String(res.status)))))
      .then((stored) =>
        // Keep a wish sent while the list was still loading.
        setWishes((sent) => [...sent.filter((wish) => !stored.some((other) => sameWish(wish, other))), ...stored]),
      )
      .catch(() => {
        // The wall is a nicety: the form keeps working without it.
      });
    return () => controller.abort();
  }, [endpoint]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Нэрээ оруулна уу.");
      return;
    }
    setError(null);
    const trimmedWish = wish.trim();
    let sentAt = new Date().toISOString();
    if (endpoint) {
      setSending(true);
      setSendError(null);
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmedName, attendance, guests: attendance === "yes" ? guests : 0, wish: trimmedWish }),
        });
        if (!res.ok) throw new Error(String(res.status));
        sentAt = ((await res.json()) as { at: string }).at;
      } catch {
        setSendError("Илгээж чадсангүй. Интернэт холболтоо шалгаад дахин оролдоно уу.");
        return;
      } finally {
        setSending(false);
      }
    }
    if (trimmedWish) {
      setWishes((prev) => [{ name: trimmedName, wish: trimmedWish, at: sentAt }, ...prev]);
    }
    setSubmittedName(trimmedName);
    setName("");
    setWish("");
    setGuests(1);
    setAttendance("yes");
  }

  return (
    <RevealSection aria-labelledby="rsvp-title">
      <SectionHeading id="rsvp-title" eyebrow="Ирц бүртгэл" title="Ирэх эсэхээ мэдэгдэнэ үү" headingFont={headingFont} />
      <p className="-mt-4 mb-8 text-center text-sm text-(--inv-fg-2)">
        Хариу өгөх эцсийн хугацаа: <span className="font-semibold text-(--inv-fg)">{formatIsoDay(rsvpDeadline)}</span>
      </p>

      <Surface className="mx-auto max-w-xl">
        <AnimatePresence mode="wait" initial={false}>
          {submittedName ? (
            <motion.div
              key="thanks"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="py-6 text-center"
              role="status"
            >
              <CircleCheck className="mx-auto size-12 text-(--inv-accent)" aria-hidden />
              <p className={`${headingFont} mt-4 text-2xl`}>Баярлалаа, {submittedName}!</p>
              <p className="mt-2 text-(--inv-fg-2)">Таны хариуг хүлээн авлаа.</p>
              <button
                type="button"
                onClick={() => setSubmittedName(null)}
                className="mt-6 text-sm font-medium text-(--inv-accent) underline-offset-4 hover:underline"
              >
                Өөр зочны хариу илгээх
              </button>
            </motion.div>
          ) : (
            <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label htmlFor={`${uid}-name`} className="mb-2 block text-sm font-medium">
                  Таны нэр
                </label>
                <input
                  id={`${uid}-name`}
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Жишээ нь: Б.Болд"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${uid}-error` : undefined}
                  className={fieldClass}
                />
                {error && (
                  <p id={`${uid}-error`} className="mt-2 text-sm text-red-500">
                    {error}
                  </p>
                )}
              </div>

              <fieldset>
                <legend className="mb-2 block text-sm font-medium">Хүрэлцэн ирэх үү?</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { value: "yes", label: "Тийм, ирнэ", Icon: Check },
                      { value: "no", label: "Ирж чадахгүй", Icon: X },
                    ] as const
                  ).map(({ value, label, Icon }) => (
                    <label
                      key={value}
                      className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-center text-sm leading-tight font-medium transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-(--inv-accent)/20 ${
                        attendance === value
                          ? "border-(--inv-accent) bg-(--inv-accent) text-(--inv-on-accent)"
                          : "border-(--inv-line) bg-(--inv-bg) hover:border-(--inv-accent)/60"
                      }`}
                    >
                      <input
                        type="radio"
                        name="attendance"
                        value={value}
                        checked={attendance === value}
                        onChange={() => setAttendance(value)}
                        className="sr-only"
                      />
                      <Icon className="size-4" aria-hidden />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              {attendance === "yes" && (
                <div>
                  <label htmlFor={`${uid}-guests`} className="mb-2 block text-sm font-medium">
                    Хэдэн хүн ирэх вэ?
                  </label>
                  <select
                    id={`${uid}-guests`}
                    name="guests"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className={fieldClass}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} хүн
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor={`${uid}-wish`} className="mb-2 block text-sm font-medium">
                  Ерөөл, мэндчилгээ <span className="font-normal text-(--inv-fg-2)">(заавал биш)</span>
                </label>
                <textarea
                  id={`${uid}-wish`}
                  name="wish"
                  rows={4}
                  value={wish}
                  onChange={(e) => setWish(e.target.value)}
                  maxLength={500}
                  placeholder="Сайхан ерөөлөө үлдээгээрэй…"
                  aria-describedby={endpoint ? `${uid}-wish-note` : undefined}
                  className={`${fieldClass} resize-none`}
                />
                {endpoint && (
                  <p id={`${uid}-wish-note`} className="mt-2 text-xs text-(--inv-fg-2)">
                    Ерөөл бичвэл таны нэртэй хамт энэ урилгыг нээсэн хүмүүст харагдана.
                  </p>
                )}
              </div>

              {sendError && (
                <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm">
                  {sendError}
                </p>
              )}
              <button
                type="submit"
                disabled={sending}
                className="inline-flex w-full disabled:opacity-70 items-center justify-center gap-2 rounded-full bg-(--inv-accent) px-6 py-3.5 font-semibold text-(--inv-on-accent) transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--inv-accent)/30 active:scale-[0.99]"
              >
                {sending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
                {sending ? "Илгээж байна…" : "Илгээх"}
              </button>
              {!endpoint && (
                <p className="text-center text-xs text-(--inv-fg-2)">
                  Энэ бол жишээ хуудас тул таны мэдээлэл хадгалагдахгүй.
                </p>
              )}
            </motion.form>
          )}
        </AnimatePresence>
      </Surface>

      {/* Wishes wall */}
      <div className="mx-auto mt-12 max-w-xl">
        <h3 className="flex items-center justify-center gap-2 text-sm font-semibold tracking-[0.2em] text-(--inv-fg-2) uppercase">
          <Heart className="size-4 text-(--inv-accent)" aria-hidden />
          Ерөөл, мэндчилгээ
        </h3>
        {wishes.length === 0 ? (
          <p className="mt-4 text-center text-sm text-(--inv-fg-2)">Анхны ерөөлийг та үлдээгээрэй.</p>
        ) : (
          <ul className="mt-6 space-y-3">
            <AnimatePresence initial={false}>
              {wishes.map((w) => (
                <motion.li
                  key={`${w.at}-${w.name}`}
                  layout
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-(--inv-line) bg-(--inv-card) p-4"
                >
                  <p className="leading-relaxed break-words whitespace-pre-line">“{w.wish}”</p>
                  <p className="mt-2 text-sm font-semibold break-words text-(--inv-accent)">— {w.name}</p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </RevealSection>
  );
}
