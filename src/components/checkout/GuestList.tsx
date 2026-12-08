"use client";

import { Loader2, RefreshCw, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { markAnswersSeen } from "@/hooks/useSeenAnswers";
import type { RsvpRecord } from "@/types/order";

const ATTENDANCE: Record<RsvpRecord["attendance"], { label: string; tone: string }> = {
  yes: { label: "Ирнэ", tone: "bg-emerald-50 text-emerald-800" },
  maybe: { label: "Магадгүй", tone: "bg-amber-50 text-amber-900" },
  no: { label: "Ирэхгүй", tone: "bg-neutral-100 text-neutral-600" },
};

/** The host's view of who is coming, with each guest's wish. */
export function GuestList({ slug, fetchAnswers }: { slug: string; fetchAnswers: (signal?: AbortSignal) => Promise<RsvpRecord[]> }) {
  const [answers, setAnswers] = useState<RsvpRecord[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    (signal?: AbortSignal) =>
      fetchAnswers(signal).then(
        (list) => {
          if (signal?.aborted) return;
          markAnswersSeen(slug, list.length);
          setAnswers(list);
          setFailed(false);
          setLoading(false);
        },
        () => {
          if (signal?.aborted) return;
          setFailed(true);
          setLoading(false);
        },
      ),
    [slug, fetchAnswers],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const coming = answers?.filter((a) => a.attendance === "yes") ?? [];
  const totals = [
    { label: "Ирэх хүн", value: coming.reduce((sum, a) => sum + a.guests, 0) },
    { label: "Хариулсан", value: answers?.length ?? 0 },
    { label: "Ирэхгүй", value: answers?.filter((a) => a.attendance === "no").length ?? 0 },
  ];

  return (
    <section aria-label="Ирцийн хариу" className="rounded-2xl border border-neutral-200 p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <Users className="size-4" aria-hidden />
          Ирцийн хариу
        </h3>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void load();
          }}
          disabled={loading}
          className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-neutral-600 underline-offset-4 hover:underline disabled:opacity-70"
        >
          {loading ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <RefreshCw className="size-3.5" aria-hidden />}
          Шинэчлэх
        </button>
      </div>

      {failed && (
        <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-800">
          Хариуг ачаалж чадсангүй. «Шинэчлэх» дарж дахин оролдоно уу.
        </p>
      )}

      {answers && (
        <>
          <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
            {totals.map((total) => (
              <div key={total.label} className="flex flex-col-reverse rounded-xl bg-neutral-50 py-2.5">
                <dt className="text-[11px] text-neutral-500">{total.label}</dt>
                <dd className="text-xl font-semibold tabular-nums">{total.value}</dd>
              </div>
            ))}
          </dl>

          {answers.length === 0 ? (
            <p className="mt-3 text-center text-xs text-neutral-500">Одоогоор хариу ирээгүй байна.</p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-100">
              {answers.map((answer, i) => (
                <li key={`${answer.at}-${i}`} className="py-2.5">
                  <div className="flex items-center gap-2">
                    <p className="min-w-0 flex-1 text-sm font-medium break-words">{answer.name}</p>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${ATTENDANCE[answer.attendance].tone}`}>
                      {ATTENDANCE[answer.attendance].label}
                      {answer.attendance === "yes" && ` · ${answer.guests} хүн`}
                    </span>
                  </div>
                  {answer.wish && <p className="mt-1 text-xs leading-relaxed break-words text-neutral-500">{answer.wish}</p>}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
