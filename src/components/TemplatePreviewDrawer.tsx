"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Link2,
  Music,
  PenLine,
  QrCode,
  Send,
  X,
} from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { getCategoryById } from "@/data/templates";
import { withAlpha } from "@/lib/color";
import { formatPrice } from "@/lib/format";
import { formatDotDate, getEventDateParts } from "@/lib/date";
import { eventTitle, fontClass, motifStyle, themeFontVars, TYPEFACES } from "@/lib/theme";
import { SM_UP, useMediaQuery } from "@/hooks/useMediaQuery";
import type { FontFamilyKey, InvitationTemplate, TemplateTheme } from "@/types/invitation";
import { categoryIcons } from "./category-icons";

interface TemplatePreviewDrawerProps {
  template: InvitationTemplate;
  open: boolean;
  onClose: () => void;
  isCustomized: boolean;
  isPublished: boolean;
  /** Start filling in the host's own details. */
  onCustomize: () => void;
  /** Pay and get the guest link (or, once paid, the link itself). */
  onCheckout: () => void;
}

const FONT_LABEL: Record<FontFamilyKey, string> = {
  serif: "Сериф — сонгодог, тансаг",
  sans: "Санс — цэвэрхэн, орчин үеийн",
  display: "Дисплей — тод, онцгой",
};

/** "Playfair — сонгодог, тансаг" when the template brings its own typeface. */
function fontLabel(theme: TemplateTheme) {
  const own = theme.typefaces?.[theme.fontFamily];
  const label = FONT_LABEL[theme.fontFamily];
  return own ? `${TYPEFACES[own].name} — ${label.split(" — ")[1]}` : label;
}

const FEATURES = [
  "Дугтуй нээх хөдөлгөөнт эффект",
  "Нүүр зураг болон 12 хүртэл зурагтай цомог",
  "Арын хөгжим (MP3)",
  "Цаг тоолуур",
  "Google Maps газрын зураг",
  "Өөрөө засдаг хөтөлбөр",
  "Ирц бүртгэл, ерөөлийн хана",
];

const NEXT_STEPS = [
  { Icon: PenLine, title: "Мэдээллээ оруулах", text: "Нэр, огноо, байршил, хөтөлбөр, зургаа оруулна" },
  { Icon: QrCode, title: "QPay-ээр төлөх", text: "Аль ч банкны аппаар хормын дотор" },
  { Icon: Send, title: "Холбоосоо хуваалцах", text: "Төлбөр орсон даруйд гарах холбоосыг зочиддоо илгээнэ" },
];

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function TemplatePreviewDrawer({
  template,
  open,
  onClose,
  isCustomized,
  isPublished,
  onCustomize,
  onCheckout,
}: TemplatePreviewDrawerProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const isDesktop = useMediaQuery(SM_UP);

  // Escape to close, Tab focus trap, restore focus on close.
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("[data-autofocus]")?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  const { theme, sampleData } = template;
  const category = getCategoryById(template.categoryId);
  const CategoryIcon = categoryIcons[template.categoryId];
  const date = getEventDateParts(sampleData.eventDate);
  const swatches = [
    { color: theme.bgPrimary, label: "Үндсэн дэвсгэр" },
    { color: theme.bgSecondary, label: "Туслах дэвсгэр" },
    { color: theme.textPrimary, label: "Текст" },
    { color: theme.accentColor, label: "Онцлох өнгө" },
    { color: theme.envelopeColor, label: "Дугтуй" },
    { color: theme.waxSealColor, label: "Лацан тамга" },
  ];

  const panelMotion = isDesktop
    ? { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } }
    : { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-neutral-950/55 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            {...panelMotion}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="absolute inset-x-0 bottom-0 flex max-h-[90dvh] flex-col overflow-hidden rounded-t-[28px] bg-white text-neutral-900 shadow-2xl sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-[440px] sm:rounded-t-none sm:rounded-l-[28px]"
          >
            {/* Grab handle (mobile) */}
            <div aria-hidden className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-neutral-200 sm:hidden" />

            {/* Header */}
            <header className="flex items-start justify-between gap-4 px-6 pt-4 pb-2 sm:pt-7">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
                  <CategoryIcon className="size-3.5" aria-hidden />
                  {category.name}
                  <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-700">
                    {template.badge}
                  </span>
                </p>
                <h2 id={titleId} className="mt-1.5 text-2xl font-semibold tracking-tight">
                  {template.name}
                </h2>
              </div>
              <button
                type="button"
                data-autofocus
                onClick={onClose}
                aria-label="Хаах"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-100 text-neutral-600 transition hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-300"
              >
                <X className="size-5" aria-hidden />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-6">
              {/* Mini preview */}
              <div
                className="relative mt-3 overflow-hidden rounded-3xl border border-black/5 px-6 py-8 text-center"
                style={{
                  ...themeFontVars(theme),
                  background: `radial-gradient(70% 60% at 50% 35%, ${withAlpha(theme.accentColor, 0.2)}, transparent 70%), linear-gradient(180deg, ${theme.bgPrimary}, ${theme.bgSecondary})`,
                  color: theme.textPrimary,
                }}
              >
                <div aria-hidden className="absolute inset-0 opacity-15" style={motifStyle(theme.motif, theme.accentColor)} />
                <p className="relative text-[10px] font-semibold tracking-[0.3em] uppercase" style={{ color: theme.accentColor }}>
                  {sampleData.eyebrow}
                </p>
                <p className={`${fontClass[theme.fontFamily]} relative mt-3 text-2xl leading-tight text-balance`}>
                  {eventTitle(template)}
                </p>
                <p className="relative mt-3 text-xs tracking-widest" style={{ color: theme.textSecondary }}>
                  {formatDotDate(date)} · {date.time}
                </p>
              </div>

              {/* Palette */}
              <section className="mt-7" aria-labelledby={`${titleId}-palette`}>
                <h3 id={`${titleId}-palette`} className="text-xs font-semibold tracking-[0.15em] text-neutral-500 uppercase">
                  Өнгөний палитр
                </h3>
                <ul className="mt-3 grid grid-cols-6 gap-2">
                  {swatches.map((s) => (
                    <li key={s.label} className="flex flex-col items-center gap-1.5" title={`${s.label} ${s.color}`}>
                      <span className="size-10 rounded-full ring-1 ring-black/10" style={{ background: s.color }} />
                      <span className="text-center text-[9px] leading-tight text-neutral-500">{s.label}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Typography & music */}
              <section className="mt-7 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-neutral-50 p-4" style={themeFontVars(theme)}>
                  <p className={`${fontClass[theme.fontFamily]} text-3xl leading-none`}>Аа Өө</p>
                  <p className="mt-2 text-xs text-neutral-500">{fontLabel(theme)}</p>
                </div>
                <div className="rounded-2xl bg-neutral-50 p-4">
                  <Music className="size-7 text-neutral-700" aria-hidden />
                  <p className="mt-2 truncate text-xs text-neutral-500">{sampleData.musicTitle || "Хөгжимгүй"}</p>
                </div>
              </section>

              {/* Included features */}
              <section className="mt-7" aria-labelledby={`${titleId}-features`}>
                <h3 id={`${titleId}-features`} className="text-xs font-semibold tracking-[0.15em] text-neutral-500 uppercase">
                  Багтсан боломжууд
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {FEATURES.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                        <Check className="size-3" aria-hidden />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Next steps */}
              <section className="mt-7" aria-labelledby={`${titleId}-steps`}>
                <h3 id={`${titleId}-steps`} className="text-xs font-semibold tracking-[0.15em] text-neutral-500 uppercase">
                  Дараагийн алхмууд
                </h3>
                <ol className="mt-3 space-y-2">
                  {NEXT_STEPS.map(({ Icon, title, text }, i) => (
                    <li key={title} className="flex items-center gap-3 rounded-2xl border border-neutral-100 p-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-neutral-900 text-white">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">
                          {i + 1}. {title}
                        </p>
                        <p className="text-xs text-neutral-500">{text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            {/* Sticky footer */}
            <footer className="border-t border-neutral-100 bg-white px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="flex items-center gap-4">
                <div className="shrink-0">
                  <p className="text-[11px] text-neutral-500">Үнэ</p>
                  <p className="text-xl font-semibold tabular-nums">{formatPrice(template.price)}</p>
                </div>
                <button
                  type="button"
                  onClick={isCustomized || isPublished ? onCheckout : onCustomize}
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-300 active:scale-[0.99]"
                >
                  {isPublished ? (
                    <>
                      <Link2 className="size-4" aria-hidden />
                      Холбоосоо харах
                    </>
                  ) : isCustomized ? (
                    <>
                      <QrCode className="size-4" aria-hidden />
                      Төлөөд холбоос авах
                    </>
                  ) : (
                    <>
                      <PenLine className="size-4" aria-hidden />
                      Мэдээллээ оруулах
                    </>
                  )}
                </button>
              </div>
            </footer>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
