"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CircleAlert,
  ExternalLink,
  ImageIcon,
  Info,
  Loader2,
  MapPin,
  PartyPopper,
  Plus,
  QrCode,
  RefreshCw,
  Share2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { getTemplateById } from "@/data/templates";
import { SM_UP, useMediaQuery } from "@/hooks/useMediaQuery";
import { useLocalOrder, type LocalOrder } from "@/hooks/useOrders";
import { formatDotDate, getEventDateParts } from "@/lib/date";
import { moveDraft } from "@/hooks/useInvitationContent";
import { formatPrice } from "@/lib/format";
import { ApiError, createOrder, fetchOrder, fetchRsvps, simulatePayment, updateOrder } from "@/lib/orderApi";
import { eventTitle } from "@/lib/theme";
import type { EditorSection, InvitationPhoto, InvitationTemplate } from "@/types/invitation";
import type { OrderResponse } from "@/types/order";
import { GuestList } from "./GuestList";
import { LinkField } from "./LinkField";

interface CheckoutDialogProps {
  open: boolean;
  /** The design with the host's text applied. */
  template: InvitationTemplate;
  photos: InvitationPhoto[];
  /** undefined: unchanged since publishing; null: removed. */
  cover: InvitationPhoto | null | undefined;
  isCustomized: boolean;
  onClose: () => void;
  onEdit: (section: EditorSection) => void;
  /** A new invitation just got its address. */
  onCreated: (slug: string) => void;
  /** Leave this invitation as it is and start another. */
  onNew: () => void;
}

type View = "review" | "paying" | "done";

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
const POLL_MS = 3000;

/**
 * Publish flow: check the details → pay with QPay → get the guest link.
 * A paid invitation reopens straight on its link, with "publish my changes".
 */
export function CheckoutDialog(props: CheckoutDialogProps) {
  const isWide = useMediaQuery(SM_UP);
  const panelMotion = isWide
    ? { initial: { opacity: 0, scale: 0.96, y: 12 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96, y: 12 } }
    : { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } };

  return (
    <AnimatePresence>
      {props.open && (
        <div key="checkout" className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-neutral-950/55 backdrop-blur-sm"
            onClick={props.onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            {...panelMotion}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
            className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-white text-neutral-900 shadow-2xl sm:max-h-[min(860px,94dvh)] sm:max-w-md sm:rounded-[28px]"
          >
            <CheckoutPanel {...props} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function CheckoutPanel({ template, photos, cover, isCustomized, onClose, onEdit, onCreated, onNew }: CheckoutDialogProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const { order, remember, forget } = useLocalOrder(template.categoryId);
  const [view, setView] = useState<View>(() => (order?.status === "paid" ? "done" : "review"));
  const [response, setResponse] = useState<OrderResponse | null>(null);
  const [busy, setBusy] = useState<"submit" | "check" | "demo" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [updated, setUpdated] = useState(false);

  /* ------------------------------- keyboard ------------------------------- */

  useEffect(() => {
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
  }, [onClose]);

  /* ------------------------------ server sync ------------------------------ */

  const slug = order?.slug;
  const token = order?.editToken;
  // Keep the template the order was placed with until the host publishes a change.
  const orderTemplateId = order?.templateId ?? template.id;
  const wasPaid = order?.status === "paid";

  /** Ask the server (and through it QPay) where this order stands. */
  const sync = useCallback(
    (signal?: AbortSignal): Promise<void> => {
      if (!slug || !token) return Promise.resolve();
      return fetchOrder(slug, token, signal).then(
        (res) => {
          if (signal?.aborted) return;
          remember(res, orderTemplateId);
          setResponse(res);
          // Just paid (in the bank app, or while the QR was up): show the link.
          if (res.status === "paid" && !wasPaid) setView("done");
        },
        (err: unknown) => {
          if (signal?.aborted) return;
          if (err instanceof ApiError && err.status === 404) forget(slug);
        },
      );
    },
    [slug, token, remember, forget, orderTemplateId, wasPaid],
  );

  // Opening the dialog: catch up on a payment made in the bank app meanwhile.
  useEffect(() => {
    const controller = new AbortController();
    void sync(controller.signal);
    return () => controller.abort();
    // Only once per opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // While the QR is shown: poll, and check at once when the host returns from the bank app.
  useEffect(() => {
    if (view !== "paying") return;
    const controller = new AbortController();
    const check = () => {
      if (document.visibilityState === "visible") void sync(controller.signal);
    };
    const timer = window.setInterval(check, POLL_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [view, sync]);

  /* -------------------------------- actions -------------------------------- */

  const keepPhotos = Boolean(order) && photos.length === 0;

  async function submit() {
    setBusy("submit");
    setError(null);
    try {
      const res = order
        ? await updateOrder(order.slug, order.editToken, template, photos, keepPhotos, cover)
        : await createOrder(template, photos, cover);
      if (!order) {
        moveDraft(template.categoryId, res.slug);
        onCreated(res.slug);
      }
      remember(res, template.id);
      setResponse(res);
      if (res.status === "paid") {
        setUpdated(Boolean(order));
        setView("done");
      } else {
        setView("paying");
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 404 && order) {
        moveDraft(order.slug, template.categoryId);
        forget(order.slug);
        setError("Өмнөх захиалга олдсонгүй. Дахин дарж шинээр үүсгэнэ үү.");
      } else {
        setError(err instanceof Error ? err.message : "Алдаа гарлаа. Дахин оролдоно уу.");
      }
    } finally {
      setBusy(null);
    }
  }

  async function checkNow() {
    setBusy("check");
    await sync();
    setBusy(null);
  }

  async function payDemo() {
    if (!order) return;
    setBusy("demo");
    setError(null);
    try {
      const res = await simulatePayment(order.slug, order.editToken);
      remember(res, order.templateId);
      setResponse(res);
      setView("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Алдаа гарлаа.");
    } finally {
      setBusy(null);
    }
  }

  const titles: Record<View, string> = {
    review: order?.status === "paid" ? "Өөрчлөлтөө нийтлэх" : "Урилгаа нийтлэх",
    paying: "QPay-ээр төлөх",
    done: "Урилга бэлэн боллоо",
  };

  return (
    <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby={titleId} className="flex min-h-0 flex-1 flex-col">
      <div aria-hidden className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-neutral-200 sm:hidden" />
      <header className="flex items-center gap-3 px-5 pt-3 pb-2 sm:px-6 sm:pt-6">
        {view === "paying" && (
          <button
            type="button"
            onClick={() => setView("review")}
            aria-label="Буцах"
            className="-ml-1 grid size-10 shrink-0 place-items-center rounded-full text-neutral-600 transition hover:bg-neutral-100"
          >
            <ArrowLeft className="size-5" aria-hidden />
          </button>
        )}
        <h2 id={titleId} className="min-w-0 flex-1 text-xl font-semibold tracking-tight sm:text-2xl">
          {titles[view]}
        </h2>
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

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
        {view === "review" && (
          <ReviewView
            template={template}
            photos={photos}
            hasCover={cover === undefined ? Boolean(order?.coverUrl) : cover !== null}
            order={order}
            isCustomized={isCustomized}
            keepPhotos={keepPhotos}
            busy={busy === "submit"}
            error={error}
            onSubmit={submit}
            onEdit={onEdit}
            onShowLink={() => setView("done")}
          />
        )}
        {view === "paying" && (
          <PayingView
            response={response}
            amount={response?.amount ?? order?.amount ?? template.price}
            busy={busy}
            error={error}
            onCheck={checkNow}
            onDemoPay={payDemo}
            onRetry={submit}
          />
        )}
        {view === "done" && order && (
          <DoneView
            key={order.slug}
            onNew={onNew}
            order={order}
            title={eventTitle(template)}
            updated={updated}
            onPublishChanges={() => {
              setUpdated(false);
              setError(null);
              setView("review");
            }}
          />
        )}
      </div>
    </div>
  );
}

/* --------------------------------- review -------------------------------- */

function Notice({ tone, children, action }: { tone: "warn" | "info"; children: ReactNode; action?: ReactNode }) {
  const Icon = tone === "warn" ? CircleAlert : Info;
  return (
    <div
      className={`flex items-start gap-2.5 rounded-2xl px-3.5 py-3 text-sm leading-snug ${
        tone === "warn" ? "bg-amber-50 text-amber-950" : "bg-neutral-100 text-neutral-700"
      }`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        {children}
        {action}
      </div>
    </div>
  );
}

function ReviewView({
  template,
  photos,
  hasCover,
  order,
  isCustomized,
  keepPhotos,
  busy,
  error,
  onSubmit,
  onEdit,
  onShowLink,
}: {
  template: InvitationTemplate;
  photos: InvitationPhoto[];
  hasCover: boolean;
  order: LocalOrder | undefined;
  isCustomized: boolean;
  keepPhotos: boolean;
  busy: boolean;
  error: string | null;
  onSubmit: () => void;
  onEdit: (section: EditorSection) => void;
  onShowLink: () => void;
}) {
  const { sampleData, theme } = template;
  const date = getEventDateParts(sampleData.eventDate);
  const [now] = useState(() => Date.now());
  const isPast = date.timestamp < now;
  const paid = order?.status === "paid";
  const photoCount = keepPhotos ? (order?.photoCount ?? 0) : photos.length;
  const publishedDesign = order && order.templateId !== template.id ? getTemplateById(order.templateId) : undefined;
  const amount = paid ? 0 : template.price;

  const editLink = (section: EditorSection, label = "Засах") => (
    <button
      type="button"
      onClick={() => onEdit(section)}
      className="mt-1.5 block text-sm font-semibold underline underline-offset-4"
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-4 pt-2">
      {/* What guests will get */}
      <div className="overflow-hidden rounded-3xl border border-neutral-200">
        <div className="px-5 py-5 text-center" style={{ background: theme.bgPrimary, color: theme.textPrimary }}>
          <p className="text-[10px] font-semibold tracking-[0.3em] uppercase" style={{ color: theme.accentColor }}>
            {sampleData.eyebrow}
          </p>
          <p className="mt-2 text-xl leading-tight font-semibold text-balance break-words">{eventTitle(template)}</p>
        </div>
        <dl className="divide-y divide-neutral-100 text-sm">
          <SummaryRow icon={CalendarDays} label="Огноо">
            {formatDotDate(date)} · {date.time}
          </SummaryRow>
          <SummaryRow icon={MapPin} label="Байршил">
            {sampleData.venue.name || "—"}
          </SummaryRow>
          {template.categoryId !== "new-year" && (
            <SummaryRow icon={ImageIcon} label="Нүүр">
              {hasCover ? "Нүүр зурагтай" : "Зураггүй"}
            </SummaryRow>
          )}
          <SummaryRow icon={ImageIcon} label="Цомог">
            {photoCount ? `${photoCount} зураг${keepPhotos ? " (өмнө нийтэлсэн)" : ""}` : "Зураггүй"}
          </SummaryRow>
        </dl>
      </div>

      {!isCustomized && (
        <Notice tone="warn" action={editLink("main", "Мэдээллээ оруулах")}>
          Жишээ текст хэвээр байна. Нэр, огноо, байршлаа оруулсан эсэхээ шалгаарай.
        </Notice>
      )}
      {isCustomized && isPast && (
        <Notice tone="warn" action={editLink("when", "Огноо засах")}>
          Арга хэмжээний огноо өнгөрсөн байна.
        </Notice>
      )}
      {publishedDesign && (
        <Notice tone="info">
          Нийтэлсэн урилгын загвар «{publishedDesign.name}». {paid ? "Нийтлэхэд" : "Төлөхөд"} «{template.name}» загвар руу
          солигдоно.
        </Notice>
      )}
      {paid && (
        <Notice tone="info">
          Зочид таны өмнө илгээсэн холбоосоор шинэ хувилбарыг шууд харна. Дахин төлөх шаардлагагүй.
        </Notice>
      )}

      {/* Price */}
      {!paid && (
        <div className="flex items-baseline justify-between rounded-2xl bg-neutral-50 px-4 py-3.5">
          <span className="text-sm text-neutral-600">«{template.name}» загвар</span>
          <span className="text-xl font-semibold tabular-nums">{formatPrice(amount)}</span>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={onSubmit}
        disabled={busy}
        className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 text-[15px] font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-300 active:scale-[0.99] disabled:opacity-70"
      >
        {busy ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {photos.length && !keepPhotos ? "Зураг илгээж байна…" : "Илгээж байна…"}
          </>
        ) : paid ? (
          <>
            <RefreshCw className="size-4" aria-hidden />
            Өөрчлөлтөө нийтлэх
          </>
        ) : (
          <>
            <QrCode className="size-4" aria-hidden />
            QPay-ээр төлөх · {formatPrice(amount)}
          </>
        )}
      </button>

      {paid ? (
        <button type="button" onClick={onShowLink} className="mx-auto block min-h-10 text-sm font-semibold text-neutral-600 underline-offset-4 hover:underline">
          Холбоосоо харах
        </button>
      ) : (
        <p className="text-center text-xs leading-relaxed text-neutral-500">
          Төлбөр баталгаажмагц урилгын холбоос шууд гарна. Дараа нь засвар хийвэл үнэгүй шинэчилнэ.
        </p>
      )}
    </div>
  );
}

function SummaryRow({ icon: Icon, label, children }: { icon: typeof MapPin; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <Icon className="size-4 shrink-0 text-neutral-400" aria-hidden />
      <dt className="w-16 shrink-0 text-neutral-500">{label}</dt>
      <dd className="min-w-0 flex-1 truncate text-right font-medium">{children}</dd>
    </div>
  );
}

/* -------------------------------- paying --------------------------------- */

function PayingView({
  response,
  amount,
  busy,
  error,
  onCheck,
  onDemoPay,
  onRetry,
}: {
  response: OrderResponse | null;
  amount: number;
  busy: "submit" | "check" | "demo" | null;
  error: string | null;
  onCheck: () => void;
  onDemoPay: () => void;
  onRetry: () => void;
}) {
  const invoice = response?.invoice;
  const qr = invoice && (
    <div className="mx-auto w-fit rounded-3xl border border-neutral-200 bg-white p-3">
      <Image
        src={`data:image/png;base64,${invoice.qrImage}`}
        alt="QPay QR код"
        width={220}
        height={220}
        unoptimized
        className="size-[220px]"
      />
    </div>
  );

  return (
    <div className="space-y-5 pt-2">
      <div className="text-center">
        <p className="text-sm text-neutral-500">Төлөх дүн</p>
        <p className="mt-0.5 text-3xl font-semibold tabular-nums">{formatPrice(amount)}</p>
      </div>

      {response?.demo ? (
        <div className="space-y-3 rounded-3xl border border-dashed border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="flex items-start gap-2 leading-snug">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            Туршилтын горим: QPay мерчант холбогдоогүй тул төлбөрийг дуурайлгана. Бодит төлбөр авахын тулд QPay тохиргоог
            оруулна.
          </p>
          <button
            type="button"
            onClick={onDemoPay}
            disabled={busy !== null}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-neutral-950 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-70"
          >
            {busy === "demo" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />}
            Төлбөр төлсөн гэж үзэх
          </button>
        </div>
      ) : invoice ? (
        <>
          {/* Phones: the bank app is on this very device. */}
          <div className="sm:hidden">
            <p className="text-sm font-semibold">Банкны аппаа сонгоно уу</p>
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {invoice.banks.map((bank) => (
                <li key={bank.link}>
                  <a
                    href={bank.link}
                    className="flex h-full flex-col items-center gap-1.5 rounded-2xl border border-neutral-200 px-1.5 py-3 text-center text-[11px] leading-tight font-medium text-neutral-700 transition active:scale-[0.97] active:bg-neutral-50"
                  >
                    <BankLogo src={bank.logo} name={bank.description || bank.name} />
                    {bank.description || bank.name}
                  </a>
                </li>
              ))}
            </ul>
            <details className="group mt-4 rounded-2xl border border-neutral-200 px-4 py-3">
              <summary className="cursor-pointer list-none text-sm font-medium [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between">
                  Өөр утаснаас QR уншуулах
                  <span aria-hidden className="text-neutral-400 transition group-open:rotate-45">＋</span>
                </span>
              </summary>
              <div className="mt-3">{qr}</div>
            </details>
          </div>

          {/* Larger screens: scan with the phone. */}
          <div className="hidden text-center sm:block">
            {qr}
            <p className="mt-3 text-sm text-neutral-600">Банкны аппаараа QR кодыг уншуулж төлнө үү.</p>
          </div>

          <p className="flex items-center justify-center gap-2 text-sm text-neutral-500" role="status">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Төлбөр хүлээж байна…
          </p>
          <button
            type="button"
            onClick={onCheck}
            disabled={busy !== null}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-neutral-200 text-sm font-semibold transition hover:bg-neutral-50 disabled:opacity-70"
          >
            {busy === "check" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RefreshCw className="size-4" aria-hidden />}
            Төлсөн, шалгах
          </button>
        </>
      ) : (
        <div className="space-y-3 rounded-3xl bg-neutral-50 p-5 text-center text-sm">
          <p>Төлбөрийн системтэй холбогдож чадсангүй.</p>
          <button
            type="button"
            onClick={onRetry}
            disabled={busy !== null}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-neutral-950 px-5 font-semibold text-white disabled:opacity-70"
          >
            {busy === "submit" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RefreshCw className="size-4" aria-hidden />}
            Дахин оролдох
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}

/** QPay's logo, or the bank's initial if the logo server is unreachable. */
function BankLogo({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-neutral-100 text-base font-semibold text-neutral-600">
        {name.trim().charAt(0).toUpperCase()}
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt=""
      width={40}
      height={40}
      unoptimized
      onError={() => setFailed(true)}
      className="size-10 rounded-xl object-contain"
    />
  );
}

/* --------------------------------- done ---------------------------------- */

function DoneView({
  order,
  title,
  updated,
  onPublishChanges,
  onNew,
}: {
  order: LocalOrder;
  title: string;
  updated: boolean;
  onPublishChanges: () => void;
  onNew: () => void;
}) {
  const [canShare] = useState(() => typeof navigator.share === "function");
  // The key sits after "#": it never reaches server logs, and it can only read.
  const hostPath = order.viewKey ? `/my/${order.slug}#${order.viewKey}` : null;
  const fetchAnswers = useCallback(
    (signal?: AbortSignal) => fetchRsvps(order.slug, order.editToken, signal),
    [order.slug, order.editToken],
  );

  async function share(path: string, text: string) {
    try {
      await navigator.share({ title, text, url: `${window.location.origin}${path}` });
    } catch {
      // Cancelled.
    }
  }

  const primary = "flex h-12 items-center justify-center gap-2 rounded-full bg-neutral-950 text-sm font-semibold text-white transition hover:bg-neutral-800";
  const secondary = "flex h-12 items-center justify-center gap-2 rounded-full bg-neutral-100 text-sm font-semibold transition hover:bg-neutral-200";

  return (
    <div className="space-y-5 pt-2">
      <div className="text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <PartyPopper className="size-8" aria-hidden />
        </span>
        <p className="mt-3 text-base font-semibold text-balance break-words">{order.title ?? title}</p>
        <p className="mt-1 text-sm leading-relaxed text-neutral-600" role="status">
          {updated
            ? "Өөрчлөлт нийтлэгдлээ. Зочид шинэ хувилбарыг харна."
            : "Энэ холбоосыг зочиддоо Messenger, Viber, SMS-ээр илгээгээрэй."}
        </p>
      </div>

      <LinkField label="Зочдод илгээх урилгын холбоос" path={order.path} />

      <div className={`grid gap-2 ${canShare ? "grid-cols-2" : "grid-cols-1"}`}>
        {canShare && (
          <button type="button" onClick={() => share(order.path, `${title} — урилга`)} className={primary}>
            <Share2 className="size-4" aria-hidden />
            Хуваалцах
          </button>
        )}
        <a href={order.path} target="_blank" rel="noopener" className={secondary}>
          <ExternalLink className="size-4" aria-hidden />
          Нээж харах
        </a>
      </div>

      {hostPath && (
        <div className="space-y-2.5 rounded-3xl bg-amber-50 p-4">
          <LinkField label="Ирцээ харах холбоос (зөвхөн танд)" path={hostPath} />
          <p className="text-xs leading-relaxed text-amber-950">
            Өөр рүүгээ илгээж хадгалаарай: ямар ч утаснаас нээхэд ирц шууд гарна. <b>Зочдод бүү илгээгээрэй.</b>
          </p>
          {canShare && (
            <button type="button" onClick={() => share(hostPath, `${title} — ирцийн хариу`)} className={`${primary} w-full`}>
              <Share2 className="size-4" aria-hidden />
              Өөр рүүгээ илгээх
            </button>
          )}
        </div>
      )}

      <GuestList slug={order.slug} fetchAnswers={fetchAnswers} />

      <div className="rounded-2xl bg-neutral-50 px-4 py-3.5 text-xs leading-relaxed text-neutral-600">
        <p>
          Урилгаа засвал <b>«Өөрчлөлтөө нийтлэх»</b> дарж шинэчилнэ. Холбоос өөрчлөгдөхгүй, дахин төлөх шаардлагагүй.
        </p>
        <p className="mt-1.5">Урилгаа засах эрх зөвхөн энэ төхөөрөмж дээр хадгалагдсан.</p>
        <button type="button" onClick={onPublishChanges} className="mt-2.5 inline-flex min-h-9 items-center gap-1.5 font-semibold text-neutral-900 underline-offset-4 hover:underline">
          <RefreshCw className="size-3.5" aria-hidden />
          Өөрчлөлтөө нийтлэх
        </button>
      </div>

      <button type="button" onClick={onNew} className={`${secondary} w-full`}>
        <Plus className="size-4" aria-hidden />
        Шинэ урилга үүсгэх
      </button>
    </div>
  );
}
