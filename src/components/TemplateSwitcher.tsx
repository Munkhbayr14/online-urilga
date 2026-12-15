"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowRight, ChevronDown, ChevronUp, Mail, MailOpen, PenLine, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { categories, getCategoryById, getTemplatesByCategory } from "@/data/templates";
import { SHORT_SCREEN, useMediaQuery } from "@/hooks/useMediaQuery";
import type { CategoryId, InvitationTemplate } from "@/types/invitation";
import { categoryIcons } from "./category-icons";

interface TemplateSwitcherProps {
  activeCategoryId: CategoryId;
  activeTemplate: InvitationTemplate;
  /** Whether template switches start from the closed envelope. */
  envelopeMode: boolean;
  /** Whether the invitation page is currently visible (envelope opened). */
  isOpen: boolean;
  /** The reader is scrolling down the invitation – shrink to the compact bar. */
  autoCompact: boolean;
  onCategoryChange: (id: CategoryId) => void;
  onTemplateChange: (id: string) => void;
  onEnvelopeModeChange: (enabled: boolean) => void;
  onReplay: () => void;
  onSelect: () => void;
  /** Open the editor for the host's own names, date, venue and schedule. */
  onEdit: () => void;
}

const SPRING = { type: "spring", stiffness: 420, damping: 34 } as const;
const FADE = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } as const;
const FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60";

function swatch(template: InvitationTemplate) {
  const { bgPrimary, accentColor, envelopeColor } = template.theme;
  return `conic-gradient(from 200deg, ${bgPrimary} 0 40%, ${accentColor} 40% 70%, ${envelopeColor} 70%)`;
}

/** Horizontal scroller state, used to fade only the edges that hide more content. */
function useScrollEdges<T extends HTMLElement>(resetKey: string) {
  const ref = useRef<T>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const start = el.scrollLeft > 4;
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    for (const child of el.children) observer.observe(child);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [resetKey]);

  const fade = 28;
  const maskImage =
    edges.start || edges.end
      ? `linear-gradient(to right, ${edges.start ? "transparent" : "black"}, black ${fade}px, black calc(100% - ${fade}px), ${edges.end ? "transparent" : "black"})`
      : undefined;

  return { ref, maskImage };
}

/**
 * Floating glassmorphism control dock.
 *
 * - Expanded: categories, templates and actions.
 * - Compact: one slim bar (current template + "Сонгох"), used while the reader
 *   scrolls down the invitation, on short (landscape) screens, or on request.
 *
 * Publishes its height as `--dock-h` (live) and `--dock-h-full` (expanded)
 * so page content can keep clear of it.
 */
export function TemplateSwitcher({
  activeCategoryId,
  activeTemplate,
  envelopeMode,
  isOpen,
  autoCompact,
  onCategoryChange,
  onTemplateChange,
  onEnvelopeModeChange,
  onReplay,
  onSelect,
  onEdit,
}: TemplateSwitcherProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<CategoryId, HTMLButtonElement | null>>>({});
  const pillRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const isShortScreen = useMediaQuery(SHORT_SCREEN);
  const templates = getTemplatesByCategory(activeCategoryId);
  const category = getCategoryById(activeCategoryId);

  // An explicit choice wins until the reader starts scrolling down again.
  const [manual, setManual] = useState<"collapsed" | "expanded" | null>(null);
  const [prevAutoCompact, setPrevAutoCompact] = useState(autoCompact);
  if (prevAutoCompact !== autoCompact) {
    setPrevAutoCompact(autoCompact);
    if (autoCompact && manual === "expanded") setManual(null);
  }
  // Opened by hand mid-page: tuck away again once the reader keeps scrolling down.
  useEffect(() => {
    if (manual !== "expanded" || !autoCompact) return;
    const startY = window.scrollY;
    const onScroll = () => {
      if (window.scrollY - startY > 48) setManual(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [manual, autoCompact]);
  const compact = manual === "collapsed" || (manual !== "expanded" && (autoCompact || isShortScreen));
  const { ref: pillsRef, maskImage: pillsMask } = useScrollEdges<HTMLDivElement>(`${activeCategoryId}:${compact}`);
  // Categories scroll sideways once there are more than fit (phones, and as more event types are added).
  const { ref: tabsRef, maskImage: tabsMask } = useScrollEdges<HTMLDivElement>(`tabs:${compact}`);

  // Publish the dock height. --dock-h-full only follows the expanded dock.
  const compactRef = useRef(compact);
  useEffect(() => {
    compactRef.current = compact;
  }, [compact]);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const root = document.documentElement;
    const update = () => {
      const height = `${el.offsetHeight}px`;
      root.style.setProperty("--dock-h", height);
      if (!compactRef.current) root.style.setProperty("--dock-h-full", height);
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--dock-h");
      root.style.removeProperty("--dock-h-full");
    };
  }, []);

  // Keep the selected category in view.
  useEffect(() => {
    if (compact) return;
    tabRefs.current[activeCategoryId]?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [activeCategoryId, compact]);

  // Keep the selected template pill in view (it can be off-screen on phones).
  useEffect(() => {
    if (compact) return;
    pillRefs.current[activeTemplate.id]?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [activeTemplate.id, compact]);

  function handleTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const index = categories.findIndex((c) => c.id === activeCategoryId);
    const last = categories.length - 1;
    const nextIndex =
      event.key === "Home" ? 0
      : event.key === "End" ? last
      : event.key === "ArrowRight" ? (index + 1) % categories.length
      : (index - 1 + categories.length) % categories.length;
    const next = categories[nextIndex];
    onCategoryChange(next.id);
    tabRefs.current[next.id]?.focus();
  }

  return (
    <div
      ref={rootRef}
      className="pointer-events-none fixed inset-x-0 right-[var(--editor-w,0px)] bottom-0 z-50 flex justify-center pt-2 pr-[max(0.75rem,env(safe-area-inset-right))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))] sm:pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:pl-[max(1.5rem,env(safe-area-inset-left))] short:pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <motion.nav
        layout
        aria-label="Загвар сонгох самбар"
        transition={SPRING}
        className={`pointer-events-auto border border-white/12 bg-neutral-950/80 text-white shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55)] backdrop-blur-2xl backdrop-saturate-150 ${
          compact ? "max-w-full p-1.5" : "w-full max-w-3xl p-1.5 sm:p-2 lg:max-w-5xl"
        }`}
        style={{ borderRadius: compact ? 9999 : 26 }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {compact ? (
            /* ------------------------------ compact bar ------------------------------ */
            <motion.div key="compact" {...FADE} className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setManual("expanded")}
                aria-expanded={false}
                aria-label={`Загварын самбарыг нээх. Одоогийн загвар: ${activeTemplate.name}`}
                className={`flex min-w-0 items-center gap-2.5 rounded-full py-1 pr-3 pl-1 text-left transition hover:bg-white/10 ${FOCUS_RING}`}
              >
                <span aria-hidden className="size-8 shrink-0 rounded-full ring-1 ring-white/25" style={{ background: swatch(activeTemplate) }} />
                <span className="flex min-w-0 flex-col leading-tight">
                  <span className="truncate text-[10px] tracking-wide text-white/55">{category.name}</span>
                  <span className="max-w-[11rem] truncate text-sm font-medium">{activeTemplate.name}</span>
                </span>
                <ChevronUp className="size-4 shrink-0 text-white/60" aria-hidden />
              </button>
              <button
                type="button"
                onClick={onEdit}
                aria-label="Урилгаа засах"
                title="Урилгаа засах"
                className={`ml-auto grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.08] text-white/85 transition hover:bg-white/15 hover:text-white ${FOCUS_RING}`}
              >
                <PenLine className="size-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={onSelect}
                className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-semibold text-neutral-950 shadow-lg shadow-black/20 transition hover:bg-white/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 active:scale-[0.98]"
              >
                Сонгох
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </motion.div>
          ) : (
            /* -------------------------------- expanded -------------------------------- */
            <motion.div key="expanded" {...FADE}>
              <LayoutGroup id="switcher">
                {/* Row 1 – categories */}
                <div className="flex items-center gap-1">
                  <div
                    ref={tabsRef}
                    role="tablist"
                    aria-label="Арга хэмжээний төрөл"
                    onKeyDown={handleTabKeyDown}
                    className="scrollbar-none flex min-w-0 flex-1 gap-0.5 overflow-x-auto overscroll-x-contain rounded-[20px] bg-white/[0.06] p-1 sm:gap-1"
                    style={{ maskImage: tabsMask, WebkitMaskImage: tabsMask }}
                  >
                    {categories.map((item) => {
                      const Icon = categoryIcons[item.id];
                      const active = item.id === activeCategoryId;
                      return (
                        <button
                          key={item.id}
                          ref={(el) => {
                            tabRefs.current[item.id] = el;
                          }}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          tabIndex={active ? 0 : -1}
                          onClick={() => onCategoryChange(item.id)}
                          className={`relative flex min-h-11 min-w-max flex-1 basis-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1.5 text-[clamp(10px,2.75vw,12px)] font-semibold tracking-tight transition-colors sm:tracking-normal sm:flex-row sm:gap-2 sm:px-1 sm:py-2.5 sm:text-sm ${FOCUS_RING} ${
                            active ? "text-neutral-950" : "text-white/70 hover:text-white"
                          }`}
                        >
                          {active && (
                            <motion.span layoutId="category-pill" transition={SPRING} className="absolute inset-0 rounded-2xl bg-white shadow-sm" />
                          )}
                          <Icon className="relative size-4 shrink-0" aria-hidden />
                          <span className="relative whitespace-nowrap">{item.name}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setManual("collapsed")}
                    aria-expanded
                    aria-label="Самбарыг нуух"
                    title="Самбарыг нуух"
                    className={`grid h-9 w-8 shrink-0 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white sm:size-10 ${FOCUS_RING}`}
                  >
                    <ChevronDown className="size-5" aria-hidden />
                  </button>
                </div>

                {/* Row 2 – templates + actions */}
                <div className="mt-1.5 flex flex-col gap-1.5 sm:mt-2 sm:gap-2 lg:flex-row lg:items-center short:flex-row short:items-center">
                  <div
                    ref={pillsRef}
                    role="radiogroup"
                    aria-label="Загварууд"
                    className="scrollbar-none -mx-0.5 flex min-w-0 flex-1 snap-x gap-1.5 overflow-x-auto overscroll-x-contain px-0.5 py-0.5"
                    style={{ maskImage: pillsMask, WebkitMaskImage: pillsMask }}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      {templates.map((template, i) => {
                        const active = template.id === activeTemplate.id;
                        return (
                          <motion.button
                            key={template.id}
                            ref={(el: HTMLButtonElement | null) => {
                              pillRefs.current[template.id] = el;
                            }}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => onTemplateChange(template.id)}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04 } }}
                            exit={{ opacity: 0, y: -8 }}
                            className={`relative flex min-h-11 shrink-0 snap-start items-center gap-2 rounded-full py-1.5 pr-3.5 pl-1.5 text-left text-sm transition-colors ${FOCUS_RING} ${
                              active ? "text-white" : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="template-pill"
                                transition={SPRING}
                                className="absolute inset-0 rounded-full bg-white/[0.14] ring-1 ring-white/25"
                              />
                            )}
                            <span aria-hidden className="relative size-7 shrink-0 rounded-full ring-1 ring-white/25" style={{ background: swatch(template) }} />
                            <span className="relative flex flex-col leading-tight">
                              <span className="font-medium whitespace-nowrap">{template.name}</span>
                              <span className="text-[10px] tracking-wide text-white/50">{template.badge}</span>
                            </span>
                          </motion.button>
                        );
                      })}
                    </AnimatePresence>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Envelope mode toggle */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={envelopeMode}
                      onClick={() => onEnvelopeModeChange(!envelopeMode)}
                      title="Загвар солих бүрт эхлээд хаалттай дугтуй харуулна"
                      className={`flex h-11 shrink-0 items-center gap-2 rounded-full bg-white/[0.06] px-3 text-sm text-white/80 transition hover:bg-white/10 hover:text-white sm:h-10 ${FOCUS_RING}`}
                    >
                      <Mail className="hidden size-4 min-[360px]:block" aria-hidden />
                      <span className="hidden xl:inline">Дугтуйтай</span>
                      <span className="sr-only xl:hidden">Дугтуйтай үзэх</span>
                      <span aria-hidden className={`relative h-5 w-9 rounded-full transition-colors ${envelopeMode ? "bg-emerald-400" : "bg-white/20"}`}>
                        <motion.span
                          layout
                          transition={SPRING}
                          className={`absolute top-0.5 size-4 rounded-full bg-white shadow ${envelopeMode ? "right-0.5" : "left-0.5"}`}
                        />
                      </span>
                    </button>

                    {/* Replay / close envelope */}
                    <button
                      type="button"
                      onClick={onReplay}
                      title={isOpen ? "Дугтуй хаах" : "Дахин нээх"}
                      className={`flex size-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white/[0.06] text-sm text-white/80 transition hover:bg-white/10 hover:text-white sm:h-10 sm:w-auto sm:px-3 ${FOCUS_RING}`}
                    >
                      {isOpen ? <RotateCcw className="size-4" aria-hidden /> : <MailOpen className="size-4" aria-hidden />}
                      <span className="sr-only sm:not-sr-only">{isOpen ? "Дугтуй хаах" : "Дахин нээх"}</span>
                    </button>

                    {/* Edit the host's own text */}
                    <button
                      type="button"
                      onClick={onEdit}
                      title="Нэр, огноо, байршил, хөтөлбөрөө засах"
                      className={`flex size-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white/[0.06] text-sm text-white/80 transition hover:bg-white/10 hover:text-white sm:h-10 sm:w-auto sm:px-3 ${FOCUS_RING}`}
                    >
                      <PenLine className="size-4" aria-hidden />
                      <span className="sr-only sm:not-sr-only">Засах</span>
                    </button>

                    {/* Primary CTA */}
                    <button
                      type="button"
                      onClick={onSelect}
                      className="group flex h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-white px-4 text-sm font-semibold whitespace-nowrap text-neutral-950 shadow-lg shadow-black/20 transition hover:bg-white/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 active:scale-[0.98] sm:h-10 lg:flex-none short:flex-none"
                    >
                      <span className="min-[400px]:hidden">Сонгох</span>
                      <span className="hidden min-[400px]:inline">Энэ загварыг сонгох</span>
                      <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </button>
                  </div>
                </div>
              </LayoutGroup>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </div>
  );
}
