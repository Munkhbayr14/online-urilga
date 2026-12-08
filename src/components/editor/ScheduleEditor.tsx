"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { newScheduleId } from "@/hooks/useInvitationContent";
import type { ScheduleItem } from "@/types/invitation";
import { inputBase, inputClass } from "./fields";

const MAX_ITEMS = 15;

/** Half an hour after the previous item, for a sensible default. */
function nextTime(previous: string | undefined): string {
  const match = /^(\d{2}):(\d{2})$/.exec(previous ?? "");
  if (!match) return "12:00";
  const total = Math.min(23 * 60 + 30, Number(match[1]) * 60 + Number(match[2]) + 30);
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** Empty times go last; "HH:MM" strings sort correctly as text. */
const byTime = (a: ScheduleItem, b: ScheduleItem) => (a.time || "99:99").localeCompare(b.time || "99:99");

function RowAction({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`grid size-9 place-items-center rounded-full transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-900/10 disabled:pointer-events-none disabled:opacity-30 ${
        danger ? "text-red-600 hover:bg-red-50" : "text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
      }`}
    >
      {children}
    </button>
  );
}

export function ScheduleEditor({ items, onChange }: { items: ScheduleItem[]; onChange: (items: ScheduleItem[]) => void }) {
  const listRef = useRef<HTMLOListElement>(null);
  const focusNext = useRef<string | null>(null);

  // Put the cursor in a freshly added row.
  useEffect(() => {
    const id = focusNext.current;
    if (!id) return;
    focusNext.current = null;
    // Focusing inside the commit leaves Chrome's caret stuck at 0 (text comes out reversed); wait a frame.
    const frame = requestAnimationFrame(() => {
      const input = listRef.current?.querySelector<HTMLInputElement>(`[data-title-for="${id}"]`);
      input?.focus({ preventScroll: true });
      input?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  });

  const keyOf = (item: ScheduleItem, i: number) => item.id ?? `row-${i}`;
  const set = (index: number, patch: Partial<ScheduleItem>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  const move = (index: number, step: number) => {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + step, 0, item);
    onChange(next);
  };
  const add = () => {
    const id = newScheduleId();
    focusNext.current = id;
    onChange([...items, { id, time: nextTime(items.at(-1)?.time), title: "" }]);
  };
  const sorted = items.every((item, i) => i === 0 || byTime(items[i - 1], item) <= 0);

  return (
    <div>
      {items.length === 0 && (
        <p className="rounded-2xl bg-neutral-50 px-4 py-5 text-center text-sm text-neutral-500">
          Хөтөлбөр хоосон байна. Зочид энэ хэсгийг харахгүй.
        </p>
      )}

      <ol ref={listRef} className="space-y-3">
        {items.map((item, i) => {
          const key = keyOf(item, i);
          const n = i + 1;
          return (
            <li key={key} className="rounded-2xl border border-neutral-200 bg-neutral-50/70 p-2.5">
              <div className="flex gap-2">
                <input
                  type="time"
                  value={item.time}
                  aria-label={`${n}-р хөтөлбөрийн цаг`}
                  onChange={(event) => set(i, { time: event.target.value })}
                  className={`${inputBase} min-h-11 w-[8.5rem] shrink-0 appearance-none px-2.5 tabular-nums`}
                />
                <input
                  data-title-for={key}
                  type="text"
                  value={item.title}
                  maxLength={60}
                  placeholder="Юу болох вэ?"
                  aria-label={`${n}-р хөтөлбөр: юу болох`}
                  onChange={(event) => set(i, { title: event.target.value })}
                  className={`${inputBase} min-w-0 flex-1`}
                />
              </div>
              <input
                type="text"
                value={item.description ?? ""}
                maxLength={120}
                placeholder="Тайлбар (заавал биш)"
                aria-label={`${n}-р хөтөлбөрийн тайлбар`}
                onChange={(event) => set(i, { description: event.target.value })}
                className={`${inputClass} mt-2`}
              />
              <div className="mt-1 flex items-center justify-end gap-0.5">
                <RowAction label={`${n}-р хөтөлбөрийг дээш зөөх`} onClick={() => move(i, -1)} disabled={i === 0}>
                  <ArrowUp className="size-4" aria-hidden />
                </RowAction>
                <RowAction label={`${n}-р хөтөлбөрийг доош зөөх`} onClick={() => move(i, 1)} disabled={i === items.length - 1}>
                  <ArrowDown className="size-4" aria-hidden />
                </RowAction>
                <RowAction label={`${n}-р хөтөлбөрийг устгах`} onClick={() => onChange(items.filter((_, j) => j !== i))} danger>
                  <Trash2 className="size-4" aria-hidden />
                </RowAction>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-3 flex flex-col gap-2">
        {items.length < MAX_ITEMS ? (
          <button
            type="button"
            onClick={add}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-neutral-300 text-sm font-semibold text-neutral-700 transition hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-900/10"
          >
            <Plus className="size-4" aria-hidden />
            Хөтөлбөр нэмэх
          </button>
        ) : (
          <p className="text-center text-xs text-neutral-500">Хамгийн ихдээ {MAX_ITEMS} хөтөлбөр оруулах боломжтой.</p>
        )}
        {!sorted && (
          <button
            type="button"
            onClick={() => onChange([...items].sort(byTime))}
            className="mx-auto inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-900"
          >
            <ArrowUpDown className="size-3.5" aria-hidden />
            Цагаар нь эрэмбэлэх
          </button>
        )}
      </div>
    </div>
  );
}
