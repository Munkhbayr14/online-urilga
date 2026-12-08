"use client";

import { ExternalLink, Loader2 } from "lucide-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { fetchHostSummary } from "@/lib/orderApi";
import type { HostSummary } from "@/types/order";
import { GuestList } from "./checkout/GuestList";
import { LinkField } from "./checkout/LinkField";

const onHashChange = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};

/**
 * The key travels after "#", which browsers never send to a server or pass on
 * as a referrer. It only reads the answers.
 */
export function HostView({ slug }: { slug: string }) {
  const viewKey = useSyncExternalStore(
    onHashChange,
    () => window.location.hash.slice(1),
    () => null,
  );
  const [summary, setSummary] = useState<HostSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!viewKey) return;
    const controller = new AbortController();
    fetchHostSummary(slug, viewKey, controller.signal).then(
      (result) => {
        setSummary(result);
        setError(null);
      },
      (reason: unknown) => {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Алдаа гарлаа.");
      },
    );
    return () => controller.abort();
  }, [slug, viewKey]);

  const fetchAnswers = useCallback(
    (signal?: AbortSignal) => fetchHostSummary(slug, viewKey ?? "", signal).then((result) => result.answers),
    [slug, viewKey],
  );

  const problem = viewKey === "" ? "Холбоос бүрэн биш байна. Илгээсэн холбоосоо бүтнээр нь нээнэ үү." : error;

  return (
    <main className="min-h-svh bg-neutral-100 px-4 py-8 text-neutral-900">
      <div className="mx-auto max-w-md space-y-5 rounded-[28px] bg-white p-5 shadow-sm sm:p-6">
        {problem ? (
          <p role="alert" className="py-10 text-center text-sm text-neutral-600">
            {problem}
          </p>
        ) : !summary ? (
          <p role="status" className="flex items-center justify-center gap-2 py-16 text-sm text-neutral-500">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Ачаалж байна…
          </p>
        ) : (
          <>
            <header className="text-center">
              <p className="text-[11px] tracking-[0.25em] text-neutral-500 uppercase">Зөвхөн танд</p>
              <h1 className="font-serif mt-2 text-4xl leading-tight font-light text-balance break-words">{summary.title}</h1>
            </header>

            {summary.status !== "paid" && (
              <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-950">
                Төлбөр баталгаажаагүй тул урилга зочдод хараахан нээгдээгүй.
              </p>
            )}

            <GuestList slug={slug} fetchAnswers={fetchAnswers} />

            {summary.status === "paid" && (
              <>
                <LinkField label="Зочдод илгээх урилгын холбоос" path={summary.path} />
                <a
                  href={summary.path}
                  target="_blank"
                  rel="noopener"
                  className="flex h-12 items-center justify-center gap-2 rounded-full bg-neutral-100 text-sm font-semibold transition hover:bg-neutral-200"
                >
                  <ExternalLink className="size-4" aria-hidden />
                  Урилгаа нээж харах
                </a>
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
