"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { InvitationPhoto } from "@/types/invitation";

interface PhotoLightboxProps {
  photos: InvitationPhoto[];
  /** Index of the photo to show; `null` = closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

const SWIPE_DISTANCE = 60;
const SWIPE_VELOCITY = 400;

/** Full-screen photo viewer: swipe / arrow keys to browse, Escape or tap backdrop to close. */
export function PhotoLightbox({ photos, index, onIndexChange }: PhotoLightboxProps) {
  const open = index !== null && photos.length > 0;
  // Portal target only exists in the browser.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <LightboxDialog
          key="lightbox"
          photos={photos}
          index={Math.min(index, photos.length - 1)}
          onIndexChange={onIndexChange}
        />
      )}
    </AnimatePresence>,
    document.body,
  );
}

function LightboxDialog({
  photos,
  index,
  onIndexChange,
}: {
  photos: InvitationPhoto[];
  index: number;
  onIndexChange: (index: number | null) => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [direction, setDirection] = useState(0);
  const photo = photos[index];
  const count = photos.length;

  const close = useCallback(() => onIndexChange(null), [onIndexChange]);
  const go = useCallback(
    (step: number) => {
      if (count < 2) return;
      setDirection(step);
      onIndexChange((index + step + count) % count);
    },
    [count, index, onIndexChange],
  );

  // Focus, scroll lock and focus restore.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = previousOverflow;
      previouslyFocused?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      else if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
      else if (event.key === "Tab") {
        // Keep keyboard focus inside the viewer.
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>("button");
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go]);

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x < -SWIPE_DISTANCE || info.velocity.x < -SWIPE_VELOCITY) go(1);
    else if (info.offset.x > SWIPE_DISTANCE || info.velocity.x > SWIPE_VELOCITY) go(-1);
    else if (info.offset.y > 120) close(); // swipe down to dismiss
  }

  const navButton =
    "absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:grid";

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Зургийн цомог"
      className="fixed inset-0 z-[60] flex flex-col bg-neutral-950 text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-[max(1rem,env(safe-area-inset-left))] pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
        <p className="text-sm tabular-nums text-white/70" aria-live="polite">
          {index + 1} / {count}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          aria-label="Хаах"
          className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>

      {/* Photo stage */}
      <div className="relative min-h-0 flex-1" onClick={(event) => event.target === event.currentTarget && close()}>
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={photo.id}
            custom={direction}
            className="absolute inset-0 touch-none px-2 sm:px-20"
            initial={{ opacity: 0, x: direction * 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -80 }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            drag
            dragSnapToOrigin
            dragElastic={0.6}
            onDragEnd={handleDragEnd}
            onClick={(event) => event.target === event.currentTarget && close()}
          >
            <Image
              src={photo.url}
              alt={`Зураг ${index + 1}`}
              fill
              unoptimized
              draggable={false}
              sizes="100vw"
              className="pointer-events-none object-contain select-none"
            />
          </motion.div>
        </AnimatePresence>

        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Өмнөх зураг" className={`${navButton} left-4`}>
              <ChevronLeft className="size-6" aria-hidden />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Дараагийн зураг" className={`${navButton} right-4`}>
              <ChevronRight className="size-6" aria-hidden />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {count > 1 && (
        <div className="scrollbar-none flex justify-center-safe gap-2 overflow-x-auto px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {photos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setDirection(i > index ? 1 : -1);
                onIndexChange(i);
              }}
              aria-label={`${i + 1}-р зураг`}
              aria-current={i === index}
              className={`relative size-12 shrink-0 overflow-hidden rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
                i === index ? "opacity-100 ring-2 ring-white" : "opacity-50 hover:opacity-80"
              }`}
            >
              <Image src={p.url} alt="" fill unoptimized sizes="48px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <p className="sr-only">Зүүн, баруун тийш шударч эсвэл сум товчоор зураг солино.</p>
    </motion.div>
  );
}
