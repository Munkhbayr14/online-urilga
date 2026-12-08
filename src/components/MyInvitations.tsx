"use client";

import { ChevronRight, MailCheck, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { getCategoryById } from "@/data/templates";
import { useAllOrders, type LocalOrder } from "@/hooks/useOrders";
import { useSeenAnswers } from "@/hooks/useSeenAnswers";
import { fetchRsvps } from "@/lib/orderApi";

const REFRESH_MS = 60_000;

/** Answer counts of the host's published invitations, kept fresh while the page is in view. */
function useAnswerCounts(orders: LocalOrder[], refreshKey: unknown) {
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const paid = orders.filter((order) => order.status === "paid");
    if (paid.length === 0) return;
    const controller = new AbortController();
    const load = () => {
      if (document.visibilityState !== "visible") return;
      for (const order of paid) {
        fetchRsvps(order.slug, order.editToken, controller.signal).then(
          (list) => setCounts((prev) => ({ ...prev, [order.slug]: list.length })),
          () => {}, // Offline: keep the last known number.
        );
      }
    };
    load();
    const timer = window.setInterval(load, REFRESH_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [orders, refreshKey]);

  return counts;
}

/**
 * The host's invitations: each with its link and the guests' answers, a badge
 * when new answers have arrived, and a way to start another. Hidden until
 * something has been published from this device.
 */
export function MyInvitations({
  onOpen,
  onNew,
  newLabel,
  activeSlug,
  refreshKey,
}: {
  onOpen: (order: LocalOrder) => void;
  onNew: () => void;
  /** The category a new invitation would be made in. */
  newLabel: string;
  activeSlug?: string;
  refreshKey: unknown;
}) {
  const orders = useAllOrders();
  const counts = useAnswerCounts(orders, refreshKey);
  const seen = useSeenAnswers();
  const [menuOpen, setMenuOpen] = useState(false);

  if (orders.length === 0) return null;

  const unread = (slug: string) => Math.max(0, (counts[slug] ?? 0) - (seen[slug] ?? 0));
  const total = orders.reduce((sum, order) => sum + unread(order.slug), 0);
  const badge = (n: number) =>
    n > 0 && <span className="shrink-0 rounded-full bg-rose-500 px-2 py-0.5 text-[11px] leading-none font-bold text-white">{n} шинэ</span>;
  const choose = (action: () => void) => {
    setMenuOpen(false);
    action();
  };

  return (
    <div className="pointer-events-auto relative">
      <button
        type="button"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
        className="flex min-h-10 items-center gap-2 rounded-full bg-white/95 px-4 text-[13px] font-semibold whitespace-nowrap text-neutral-900 shadow-lg shadow-black/15 backdrop-blur-xl transition hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-400/50"
      >
        <MailCheck className="size-4" aria-hidden />
        Миний урилга
        {badge(total)}
      </button>

      {menuOpen && (
        <div className="absolute top-full left-0 mt-2 w-72 max-w-[calc(100vw-5rem)] rounded-3xl bg-white p-1.5 text-neutral-900 shadow-2xl">
          <ul className="max-h-[45dvh] overflow-y-auto">
            {[...orders].reverse().map((order) => (
              <li key={order.slug}>
                <button
                  type="button"
                  aria-current={order.slug === activeSlug ? "true" : undefined}
                  onClick={() => choose(() => onOpen(order))}
                  className={`flex min-h-14 w-full items-center gap-2 rounded-2xl px-3 py-2 transition hover:bg-neutral-100 ${
                    order.slug === activeSlug ? "bg-neutral-100" : ""
                  }`}
                >
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-sm font-semibold">{order.title ?? "Нийтэлсэн урилга"}</span>
                    <span className="block truncate text-xs text-neutral-500">
                      {order.status === "paid" ? getCategoryById(order.categoryId).name : "Төлбөр хүлээгдэж байна"}
                    </span>
                  </span>
                  {badge(unread(order.slug))}
                  <ChevronRight className="size-4 shrink-0 text-neutral-400" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => choose(onNew)}
            className="mt-1 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-neutral-950 px-3 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            <Plus className="size-4" aria-hidden />
            Шинэ урилга ({newLabel})
          </button>
        </div>
      )}
    </div>
  );
}
