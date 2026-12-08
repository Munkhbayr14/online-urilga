"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_CATEGORY_ID, getCategoryById, getDefaultTemplate, getTemplateById } from "@/data/templates";
import { useInvitationAudio } from "@/hooks/useInvitationAudio";
import { useInvitationContent } from "@/hooks/useInvitationContent";
import { setActiveOrder, useAllOrders, useLocalOrder, type LocalOrder } from "@/hooks/useOrders";
import { LG_UP, useMediaQuery } from "@/hooks/useMediaQuery";
import { usePhotoAlbums } from "@/hooks/usePhotoAlbums";
import { useScrollAway } from "@/hooks/useScrollAway";
import type { CategoryId, EditorSection, InvitationTemplate } from "@/types/invitation";
import { CheckoutDialog } from "./checkout/CheckoutDialog";
import { EDITOR_WIDTH, InvitationEditor } from "./editor/InvitationEditor";
import { EnvelopeIntro, type EnvelopeIntroHandle } from "./EnvelopeIntro";
import { FallingLayer } from "./FallingLayer";
import { InvitationCanvas } from "./InvitationCanvas";
import { MusicToggle } from "./MusicToggle";
import { MyInvitations } from "./MyInvitations";
import { TemplatePreviewDrawer } from "./TemplatePreviewDrawer";
import { TemplateSwitcher } from "./TemplateSwitcher";

/**
 * One-page live showcase: owns the selected category/template, the envelope
 * state and the single audio element, and composes the dock, envelope,
 * invitation canvas and preview drawer.
 */
export function InvitationShowcase() {
  const [categoryId, setCategoryId] = useState<CategoryId>(DEFAULT_CATEGORY_ID);
  const [templateId, setTemplateId] = useState(() => getDefaultTemplate(DEFAULT_CATEGORY_ID).id);
  const [lastTemplateByCategory, setLastTemplateByCategory] = useState<Partial<Record<CategoryId, string>>>({});
  const [envelopeMode, setEnvelopeMode] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [editor, setEditor] = useState<{ open: boolean; section: EditorSection; request: number }>({
    open: false,
    section: "main",
    request: 0,
  });
  // Desktop edits beside the live invitation; smaller screens get a modal sheet.
  const isLarge = useMediaQuery(LG_UP);
  const editorModal = editor.open && !isLarge;

  const audio = useInvitationAudio();
  // The invitation being worked on: a published one, or the category's new one.
  const { order } = useLocalOrder(categoryId);
  const draftKey = order?.slug ?? categoryId;
  const hasPublished = useAllOrders().length > 0;
  // Photos live per invitation so wedding photos never show up on a birthday template.
  const album = usePhotoAlbums(draftKey);
  // While the reader scrolls down the invitation, floating chrome steps aside.
  const scrolledAway = useScrollAway(isOpen && !drawerOpen && !editorModal && !checkoutOpen);
  const envelopeRef = useRef<EnvelopeIntroHandle | null>(null);
  const scrollTopAfterSwap = useRef(false);

  const baseTemplate = getTemplateById(templateId) ?? getDefaultTemplate(categoryId);
  // The host's own names, date, venue and schedule laid over the chosen design.
  const content = useInvitationContent(baseTemplate, draftKey);
  const template = content.template;
  // This device's choice, else the one already published (the album is empty after a reload).
  const publishedCover = order?.coverUrl
    ? { id: order.coverUrl, url: order.coverUrl, width: 1200, height: 1500, name: "cover" }
    : undefined;
  const cover = album.cover === undefined ? publishedCover : (album.cover ?? undefined);
  const { theme, sampleData } = template;

  /* ----------------------------- side effects ----------------------------- */

  // Lock page scroll while the envelope or drawer covers the screen.
  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = !isOpen || drawerOpen || editorModal || checkoutOpen ? "hidden" : "";
    return () => {
      root.style.overflow = "";
    };
  }, [isOpen, drawerOpen, editorModal, checkoutOpen]);

  // Desktop side panel: fixed chrome and the page make room for it.
  const editorBeside = editor.open && isLarge;
  useEffect(() => {
    const root = document.documentElement;
    if (editorBeside) root.style.setProperty("--editor-w", `${EDITOR_WIDTH}px`);
    else root.style.removeProperty("--editor-w");
  }, [editorBeside]);

  // Page background follows the template (prevents flashes between swaps & on overscroll).
  useEffect(() => {
    document.body.style.backgroundColor = theme.bgPrimary;
  }, [theme.bgPrimary]);

  // A newly chosen (or reset) track takes over, keeping play/pause as it was.
  const { setTrack } = audio;
  useEffect(() => {
    setTrack(sampleData.mp3Url);
  }, [setTrack, sampleData.mp3Url]);

  /* -------------------------------- actions ------------------------------- */

  const showTemplate = useCallback(
    (next: InvitationTemplate) => {
      setTemplateId(next.id);
      setLastTemplateByCategory((prev) => ({ ...prev, [next.categoryId]: next.id }));
      if (envelopeMode) {
        // Every switch starts from the closed envelope; music restarts on open.
        audio.pause();
        setIsOpen(false);
      } else {
        // Browse mode: swap track but keep the current play/pause state.
        audio.setTrack(next.sampleData.mp3Url);
      }
    },
    [audio, envelopeMode],
  );

  const handleCategoryChange = useCallback(
    (id: CategoryId) => {
      if (id === categoryId) return;
      setCategoryId(id);
      scrollTopAfterSwap.current = true;
      const remembered = lastTemplateByCategory[id];
      showTemplate((remembered && getTemplateById(remembered)) || getDefaultTemplate(id));
    },
    [categoryId, lastTemplateByCategory, showTemplate],
  );

  const handleTemplateChange = useCallback(
    (id: string) => {
      if (id === templateId) return;
      const next = getTemplateById(id);
      if (next) showTemplate(next);
    },
    [templateId, showTemplate],
  );

  // Runs inside the click handler → allowed to start audio on every browser.
  const handleOpenStart = useCallback(() => {
    audio.play(sampleData.mp3Url);
  }, [audio, sampleData.mp3Url]);

  const handleOpened = useCallback(() => setIsOpen(true), []);

  const closeEnvelope = useCallback(() => {
    audio.pause();
    setIsOpen(false);
    window.scrollTo({ top: 0 });
  }, [audio]);

  const handleReplay = useCallback(() => {
    if (isOpen) closeEnvelope();
    else envelopeRef.current?.open();
  }, [isOpen, closeEnvelope]);

  const handleEnvelopeModeChange = useCallback(
    (enabled: boolean) => {
      setEnvelopeMode(enabled);
      if (enabled && isOpen) closeEnvelope();
      if (!enabled && !isOpen) {
        audio.setTrack(sampleData.mp3Url);
        setIsOpen(true);
      }
    },
    [audio, closeEnvelope, isOpen, sampleData.mp3Url],
  );

  const openEditor = useCallback((section: EditorSection = "main") => {
    setDrawerOpen(false);
    setCheckoutOpen(false);
    setEditor((prev) => ({ open: true, section, request: prev.request + 1 }));
  }, []);

  // After listening around in the editor: back to the invitation's own track, silent behind
  // the envelope. Held in a ref so the close handlers stay stable (the editor moves focus
  // whenever its `onClose` changes).
  const settleMusic = useRef(() => {});
  useEffect(() => {
    settleMusic.current = () => {
      audio.setTrack(sampleData.mp3Url);
      if (!isOpen) audio.pause();
    };
  }, [audio, isOpen, sampleData.mp3Url]);

  const closeEditor = useCallback(() => {
    settleMusic.current();
    setEditor((prev) => ({ ...prev, open: false }));
  }, []);

  const openCheckout = useCallback(() => {
    settleMusic.current();
    setDrawerOpen(false);
    setEditor((prev) => ({ ...prev, open: false }));
    setCheckoutOpen(true);
  }, []);

  const closeCheckout = useCallback(() => setCheckoutOpen(false), []);

  /** "Миний урилга": switch to that invitation and show its link and answers. */
  const openPublished = useCallback(
    (target: LocalOrder) => {
      setActiveOrder(target.categoryId, target.slug);
      const design = getTemplateById(target.templateId) ?? getDefaultTemplate(target.categoryId);
      if (target.categoryId !== categoryId) scrollTopAfterSwap.current = true;
      setCategoryId(target.categoryId);
      if (design.id !== templateId) showTemplate(design);
      openCheckout();
    },
    [categoryId, templateId, showTemplate, openCheckout],
  );

  /** A blank invitation of this category; the published ones stay as they are. */
  const startNewInvitation = useCallback(() => {
    setActiveOrder(categoryId, undefined);
    openEditor("main");
  }, [categoryId, openEditor]);

  // Only keep the ref while *this* envelope instance is mounted (old ones linger during exit).
  const setEnvelopeRef = useCallback((handle: EnvelopeIntroHandle | null) => {
    envelopeRef.current = handle;
    return () => {
      if (envelopeRef.current === handle) envelopeRef.current = null;
    };
  }, []);

  /* --------------------------------- render -------------------------------- */

  return (
    <>
      {/* Brand */}
      <div
        className={`pointer-events-none fixed top-[max(0.75rem,env(safe-area-inset-top))] left-[max(0.75rem,env(safe-area-inset-left))] z-50 flex items-center gap-2 transition duration-300 ease-out sm:top-[max(1.25rem,env(safe-area-inset-top))] sm:left-[max(1.5rem,env(safe-area-inset-left))] ${
          scrolledAway ? "-translate-y-3 opacity-0" : ""
        }`}
      >
        <div className={`flex items-center gap-2 rounded-full border border-white/10 bg-neutral-950/80 py-1 pr-3.5 pl-1 text-white shadow-lg shadow-black/20 backdrop-blur-xl sm:py-1.5 sm:pr-4 sm:pl-1.5 ${hasPublished ? "max-sm:gap-0 max-sm:pr-1" : ""}`}>
          <span
            aria-hidden
            className="grid size-7 place-items-center rounded-full font-serif text-sm font-semibold sm:size-8 sm:text-base"
            style={{ background: theme.accentColor, color: theme.bgPrimary }}
          >
            У
          </span>
          {/* Phones: the host's button takes the name's place, so nothing covers the page. */}
          <span className={`text-[13px] font-semibold tracking-tight sm:text-sm ${hasPublished ? "max-sm:sr-only" : ""}`}>
            Онлайн Урилга
          </span>
        </div>
        {!scrolledAway && (
          <MyInvitations
            onOpen={openPublished}
            onNew={startNewInvitation}
            newLabel={getCategoryById(categoryId).name}
            activeSlug={order?.slug}
            refreshKey={checkoutOpen}
          />
        )}
      </div>

      <AnimatePresence>
        {isOpen && sampleData.mp3Url && (
          <MusicToggle
            key="music"
            isPlaying={audio.isPlaying}
            hasError={audio.hasError}
            accentColor={theme.accentColor}
            trackTitle={sampleData.musicTitle}
            onToggle={() => (audio.isPlaying ? audio.pause() : audio.play(sampleData.mp3Url))}
          />
        )}
      </AnimatePresence>

      <main className="pr-[var(--editor-w,0px)] transition-[padding] duration-300 ease-out">
        <AnimatePresence
          mode="wait"
          onExitComplete={() => {
            if (scrollTopAfterSwap.current) {
              scrollTopAfterSwap.current = false;
              window.scrollTo({ top: 0 });
            }
          }}
        >
          {isOpen && (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <InvitationCanvas template={template} album={album} cover={cover} onEdit={openEditor} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {!isOpen && (
          <EnvelopeIntro
            key={template.id}
            ref={setEnvelopeRef}
            template={template}
            onOpenStart={handleOpenStart}
            onOpened={handleOpened}
          />
        )}
      </AnimatePresence>

      <FallingLayer theme={theme} />

      <TemplateSwitcher
        activeCategoryId={categoryId}
        activeTemplate={template}
        envelopeMode={envelopeMode}
        isOpen={isOpen}
        autoCompact={scrolledAway}
        onCategoryChange={handleCategoryChange}
        onTemplateChange={handleTemplateChange}
        onEnvelopeModeChange={handleEnvelopeModeChange}
        onReplay={handleReplay}
        onSelect={() => setDrawerOpen(true)}
        onEdit={() => openEditor("main")}
      />

      <TemplatePreviewDrawer
        template={template}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        isCustomized={content.isCustomized}
        isPublished={order?.status === "paid"}
        onCustomize={() => openEditor("main")}
        onCheckout={openCheckout}
      />

      <InvitationEditor
        open={editor.open}
        section={editor.section}
        request={editor.request}
        modal={!isLarge}
        template={template}
        editing={order ? (order.title ?? "Нийтэлсэн урилга") : undefined}
        audio={audio}
        album={album}
        cover={cover}
        isCustomized={content.isCustomized}
        onChange={content.update}
        onReset={content.reset}
        onClose={closeEditor}
        isPublished={order?.status === "paid"}
        onCheckout={openCheckout}
      />

      <CheckoutDialog
        open={checkoutOpen}
        template={template}
        photos={album.photos}
        cover={album.cover}
        onCreated={(slug) => album.move(categoryId, slug)}
        onNew={startNewInvitation}
        isCustomized={content.isCustomized}
        onClose={closeCheckout}
        onEdit={openEditor}
      />
    </>
  );
}
