"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Link2, PenLine, QrCode, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { getCategoryById } from "@/data/templates";
import type { InvitationAudio } from "@/hooks/useInvitationAudio";
import type { PhotoAlbum } from "@/hooks/usePhotoAlbums";
import type { ContentPatch } from "@/hooks/useInvitationContent";
import { SM_UP, useMediaQuery } from "@/hooks/useMediaQuery";
import { fromDateTimeInputs, toDateTimeInputs } from "@/lib/date";
import type { EditorSection, InvitationPhoto, InvitationTemplate } from "@/types/invitation";
import { CoverField } from "./CoverField";
import { EditorGroup, NumberField, PickerField, TextField } from "./fields";
import { LocationFields } from "./LocationFields";
import { MusicPicker } from "./MusicPicker";
import { ScheduleEditor } from "./ScheduleEditor";

/** Width of the desktop side panel; the page makes room for it via `--editor-w`. */
export const EDITOR_WIDTH = 440;

const SECTIONS: { id: EditorSection; label: string }[] = [
  { id: "main", label: "Гол мэдээлэл" },
  { id: "when", label: "Хэзээ, хаана" },
  { id: "schedule", label: "Хөтөлбөр" },
  { id: "message", label: "Урилгын үг" },
  { id: "music", label: "Хөгжим" },
];

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';

interface InvitationEditorProps {
  open: boolean;
  section: EditorSection;
  /** Changes on every "edit this part" request, even for the same section. */
  request: number;
  /** Phones and tablets: a modal sheet. Desktop: a side panel beside the live invitation. */
  modal: boolean;
  template: InvitationTemplate;
  /** The published invitation being changed; unset for a new one. */
  editing?: string;
  album: PhotoAlbum;
  /** The front photo currently shown. */
  cover?: InvitationPhoto;
  /** The page's single audio player, so listening here never doubles the sound. */
  audio: InvitationAudio;
  isCustomized: boolean;
  onChange: (patch: ContentPatch) => void;
  onReset: () => void;
  onClose: () => void;
  /** Already paid: the button leads to the link and "publish changes" instead of payment. */
  isPublished: boolean;
  onCheckout: () => void;
}

export function InvitationEditor(props: InvitationEditorProps) {
  const isWide = useMediaQuery(SM_UP);
  const { open, modal, onClose } = props;
  const panelMotion = isWide
    ? { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } }
    : { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } };

  return (
    <AnimatePresence>
      {open && modal && (
        <motion.div
          key="backdrop"
          aria-hidden
          className="fixed inset-0 z-[60] bg-neutral-950/45 backdrop-blur-[2px]"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />
      )}
      {open && (
        <motion.div
          key="panel"
          {...panelMotion}
          transition={{ type: "spring", stiffness: 320, damping: 34 }}
          className="fixed inset-x-0 bottom-0 z-[61] flex h-[92dvh] flex-col overflow-hidden rounded-t-[28px] bg-white text-neutral-900 shadow-2xl sm:inset-y-0 sm:right-0 sm:left-auto sm:h-auto sm:w-[440px] sm:rounded-t-none sm:rounded-l-[28px] lg:rounded-l-none lg:border-l lg:border-neutral-200 lg:shadow-[-24px_0_60px_-30px_rgb(0_0_0/0.35)]"
        >
          <EditorPanel {...props} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function EditorPanel({
  section,
  request,
  modal,
  template,
  editing,
  audio,
  album,
  cover,
  isCustomized,
  onChange,
  onReset,
  onClose,
  isPublished,
  onCheckout,
}: InvitationEditorProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<EditorSection>(section);
  // Bumped on reset so number fields drop their local text.
  const [revision, setRevision] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  // While a chip click scrolls smoothly, the scroll-spy keeps its hands off the highlight.
  const spyPausedUntil = useRef(0);
  const category = getCategoryById(template.categoryId);
  const data = template.sampleData;

  const scrollToSection = useCallback((id: EditorSection, behavior: ScrollBehavior) => {
    const container = scrollRef.current;
    const target = container?.querySelector<HTMLElement>(`#editor-${id}`);
    if (!container || !target) return;
    const offset = (navRef.current?.offsetHeight ?? 0) + 4;
    spyPausedUntil.current = performance.now() + 700;
    container.scrollTo({ top: target.offsetTop - offset, behavior });
    setActive(id);
  }, []);

  // Jump to the requested part on open and on every later request.
  useEffect(() => {
    scrollToSection(section, "instant");
  }, [section, request, scrollToSection]);

  // Escape closes; modal sheets also trap focus. Focus returns to where it was.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });

    function onKeyDown(event: KeyboardEvent) {
      if (!panel) return;
      // Beside the page (desktop) the panel only reacts while it has focus.
      if (!modal && !panel.contains(document.activeElement)) return;
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !modal) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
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
      if (previouslyFocused?.isConnected) previouslyFocused.focus({ preventScroll: true });
    };
  }, [modal, onClose]);

  // Highlight the part being looked at.
  function handleScroll() {
    const container = scrollRef.current;
    if (!container || performance.now() < spyPausedUntil.current) return;
    const line = container.scrollTop + (navRef.current?.offsetHeight ?? 0) + 24;
    const atBottom = container.scrollTop + container.clientHeight >= container.scrollHeight - 4;
    let current: EditorSection = "main";
    for (const { id } of SECTIONS) {
      const el = container.querySelector<HTMLElement>(`#editor-${id}`);
      if (el && el.offsetTop <= line) current = id;
    }
    setActive(atBottom ? "music" : current);
  }

  const { date, time } = toDateTimeInputs(data.eventDate);

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal={modal}
      aria-labelledby={titleId}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div aria-hidden className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-neutral-200 sm:hidden" />

      <header className="flex items-start justify-between gap-4 px-5 pt-3 pb-1 sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-medium text-neutral-500">
            <PenLine className="size-3.5" aria-hidden />
            {category.name} · {editing ?? "Шинэ урилга"}
          </p>
          <h2 id={titleId} className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
            Урилгаа засах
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

      <div ref={scrollRef} onScroll={handleScroll} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <p className="px-5 pt-1 text-xs leading-relaxed text-neutral-500 sm:px-6">
          Өөрчлөлт урилга дээр шууд харагдана. Оруулсан мэдээлэл тань энэ урилгад хадгалагдах тул загвараа чөлөөтэй сольж болно.
        </p>

        {/* Section shortcuts */}
        <nav
          ref={navRef}
          aria-label="Засах хэсгүүд"
          className="scrollbar-none sticky top-0 z-10 mt-3 flex gap-1.5 overflow-x-auto border-b border-neutral-100 bg-white/95 px-5 py-2.5 backdrop-blur sm:px-6"
        >
          {SECTIONS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-current={active === id ? "true" : undefined}
              onClick={() => scrollToSection(id, "smooth")}
              className={`min-h-9 shrink-0 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-900/10 ${
                active === id ? "bg-neutral-950 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div key={`${template.categoryId}:${revision}`} className="px-5 pb-8 sm:px-6">
          {/* ------------------------------ main ------------------------------ */}
          <EditorGroup id="editor-main" title="Гол мэдээлэл">
            {template.categoryId !== "new-year" && <CoverField album={album} cover={cover} />}
            <MainFields template={template} onChange={onChange} />
            <TextField
              label="Урилгын гарчиг"
              value={data.eyebrow}
              maxLength={50}
              hint="Нүүрэн дээрх жижиг бичиг, дугтуйн гарчиг."
              onChange={(eyebrow) => onChange({ eyebrow })}
            />
            <TextField
              label="Лацан тамганы үсэг"
              value={data.monogram}
              maxLength={4}
              hint="Дугтуйн лацан дээр гарна. 1–4 тэмдэгт, жишээ нь Н&Т."
              onChange={(monogram) => onChange({ monogram })}
            />
          </EditorGroup>

          {/* ------------------------------ when ------------------------------ */}
          <EditorGroup id="editor-when" title="Хэзээ, хаана" description="Огноо, цаг нь цаг тоолуур болон календарьт нэмэх товчинд мөн хэрэглэгдэнэ.">
            <div className="grid grid-cols-[1fr_auto] gap-3">
              <PickerField label="Огноо" type="date" value={date} onChange={(d) => onChange({ eventDate: fromDateTimeInputs(d, time) })} />
              <PickerField
                label="Эхлэх цаг"
                type="time"
                value={time}
                className="w-[8.5rem]"
                onChange={(t) => onChange({ eventDate: fromDateTimeInputs(date, t) })}
              />
            </div>
            <LocationFields categoryId={template.categoryId} venue={data.venue} onChange={(venue) => onChange({ venue })} />
            <TextField
              label="Хувцаслалт"
              optional
              value={data.dressCode ?? ""}
              maxLength={80}
              placeholder="Жишээ нь: Цайвар өнгийн хувцаслалт"
              hint="Хоосон үлдээвэл урилга дээр гарахгүй."
              onChange={(dressCode) => onChange({ dressCode })}
            />
            <PickerField
              label="Хариу өгөх эцсийн огноо"
              type="date"
              value={data.rsvpDeadline}
              onChange={(rsvpDeadline) => onChange({ rsvpDeadline })}
            />
          </EditorGroup>

          {/* ---------------------------- schedule ---------------------------- */}
          <EditorGroup id="editor-schedule" title="Хөтөлбөр" description="Цаг, юу болохыг бичээд дарааллыг сумаар зөөнө.">
            <ScheduleEditor items={data.schedule} onChange={(schedule) => onChange({ schedule })} />
          </EditorGroup>

          {/* ---------------------------- message ----------------------------- */}
          <EditorGroup id="editor-message" title="Урилгын үг">
            <TextField
              label="Урилгын үг"
              multiline
              rows={6}
              showCount
              value={data.message}
              maxLength={800}
              onChange={(message) => onChange({ message })}
            />
            {(template.categoryId === "haircut" || template.categoryId === "housewarming") && (
              <TextField
                label="Ерөөл"
                multiline
                rows={5}
                showCount
                value={template.sampleData.blessing}
                maxLength={500}
                hint="Мөр бүрийг шинэ мөрөнд бичнэ үү."
                onChange={(blessing) => onChange({ blessing })}
              />
            )}
            <TextField
              label="Урьж буй"
              value={data.hosts}
              maxLength={80}
              hint="«Хүндэтгэсэн,» гэсэн үгийн доор гарна."
              placeholder="Жишээ нь: Хоёр талын эцэг эх"
              onChange={(hosts) => onChange({ hosts })}
            />
          </EditorGroup>

          {/* ------------------------------ music ----------------------------- */}
          <EditorGroup id="editor-music" title="Хөгжим" description="Дугтуй нээхэд эгшиглэх ая. Сонгоход шууд сонсогдоно.">
            <MusicPicker template={template} audio={audio} onChange={onChange} />
          </EditorGroup>

          {/* ----------------------------- reset ------------------------------ */}
          {isCustomized && (
            <div className="mt-10 rounded-2xl border border-neutral-200 p-4">
              {confirmReset ? (
                <>
                  <p className="text-sm text-neutral-700">Таны оруулсан бүх мэдээлэл устаж, жишээ текст рүү буцна. Итгэлтэй байна уу?</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onReset();
                        setConfirmReset(false);
                        setRevision((r) => r + 1);
                      }}
                      className="h-10 rounded-full bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                      Тийм, буцаах
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="h-10 rounded-full px-4 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-100"
                    >
                      Болих
                    </button>
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-neutral-950"
                >
                  <RotateCcw className="size-4" aria-hidden />
                  Жишээ текст рүү буцаах
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <footer className="border-t border-neutral-100 bg-white px-5 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
        <p className="flex items-center gap-1.5 text-xs leading-snug text-neutral-500">
          <Check className="size-3.5 shrink-0 text-emerald-600" aria-hidden />
          {isPublished
            ? "Хадгалагдсан. Зочдод харуулахын тулд өөрчлөлтөө нийтлээрэй."
            : "Энэ төхөөрөмж дээр автоматаар хадгалагдана"}
        </p>
        <div className="mt-2.5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-12 shrink-0 rounded-full border border-neutral-200 px-5 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-300 active:scale-[0.98]"
          >
            Болсон
          </button>
          <button
            type="button"
            onClick={onCheckout}
            className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-neutral-950 px-4 text-sm font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-300 active:scale-[0.98]"
          >
            {isPublished ? <Link2 className="size-4 shrink-0" aria-hidden /> : <QrCode className="size-4 shrink-0" aria-hidden />}
            <span className="truncate">{isPublished ? "Нийтлэх, холбоос" : "Төлөөд холбоос авах"}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}

/** The names and headline fields, which differ per event type. */
function MainFields({ template, onChange }: { template: InvitationTemplate; onChange: (patch: ContentPatch) => void }) {
  switch (template.categoryId) {
    case "wedding": {
      const d = template.sampleData;
      return (
        <>
          <div className="grid grid-cols-2 gap-3">
            <TextField label="Сүйт бүсгүй" value={d.bride} maxLength={30} autoComplete="off" onChange={(bride) => onChange({ bride })} />
            <TextField label="Хүргэн" value={d.groom} maxLength={30} onChange={(groom) => onChange({ groom })} />
          </div>
          <TextField label="Ишлэл" optional multiline rows={3} showCount value={d.quote} maxLength={200} onChange={(quote) => onChange({ quote })} />
        </>
      );
    }
    case "new-year": {
      const d = template.sampleData;
      return (
        <>
          <TextField label="Байгууллага, хамт олон" value={d.organization} maxLength={60} onChange={(organization) => onChange({ organization })} />
          <div className="grid grid-cols-[1fr_6.5rem] gap-3">
            <TextField label="Үдэшлэгийн нэр" value={d.galaTitle} maxLength={60} onChange={(galaTitle) => onChange({ galaTitle })} />
            <NumberField label="Он" value={d.year} min={2000} max={2100} onChange={(year) => onChange({ year })} />
          </div>
        </>
      );
    }
    case "birthday": {
      const d = template.sampleData;
      return (
        <>
          <div className="grid grid-cols-[1fr_6rem] gap-3">
            <TextField label="Баяр тэмдэглэгч" value={d.celebrant} maxLength={40} onChange={(celebrant) => onChange({ celebrant })} />
            <NumberField label="Нас" value={d.age} min={1} max={120} onChange={(age) => onChange({ age })} />
          </div>
          <TextField
            label="Баярын нэр"
            value={d.celebrationTitle}
            maxLength={60}
            placeholder="Жишээ нь: 60 насны ойн баяр"
            onChange={(celebrationTitle) => onChange({ celebrationTitle })}
          />
        </>
      );
    }
    case "haircut": {
      const d = template.sampleData;
      return (
        <>
          <div className="grid grid-cols-[1fr_6.5rem] gap-3">
            <TextField label="Хүүхдийн нэр" value={d.childName} maxLength={30} onChange={(childName) => onChange({ childName })} />
            <TextField label="Нас" value={d.childAge} maxLength={12} placeholder="3 нас" onChange={(childAge) => onChange({ childAge })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <TextField label="Аав" value={d.father} maxLength={30} onChange={(father) => onChange({ father })} />
            <TextField label="Ээж" value={d.mother} maxLength={30} onChange={(mother) => onChange({ mother })} />
          </div>
        </>
      );
    }
    case "housewarming": {
      const d = template.sampleData;
      return (
        <TextField
          label="Гэр бүл"
          value={d.family}
          maxLength={40}
          placeholder="Жишээ нь: Ганболдынхон"
          hint="Урилгын нүүрэнд том үсгээр гарна."
          onChange={(family) => onChange({ family })}
        />
      );
    }
  }
}
