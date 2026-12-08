"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Loader2, Lock, Star, Trash2, X } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState, type DragEvent } from "react";
import { ACCEPTED_TYPES, MAX_PHOTOS, type PhotoAlbum } from "@/hooks/usePhotoAlbums";
import type { CategoryId } from "@/types/invitation";
import { PhotoLightbox } from "./PhotoLightbox";
import { RevealSection, SectionHeading } from "./primitives";

const COPY: Record<CategoryId, { eyebrow: string; title: string; empty: string }> = {
  wedding: {
    eyebrow: "Дурсамж",
    title: "Бидний хайрын түүх",
    empty: "Сүйн зураг, хамтдаа өнгөрүүлсэн агшнуудаа нэмээрэй. Эхний зураг урилгын нүүрэнд байрлана.",
  },
  "new-year": {
    eyebrow: "Дурсамж",
    title: "Өнгөрсөн оны агшнууд",
    empty: "Хамт олны зураг, өнгөрсөн үдэшлэгийн агшнуудаа нэмээрэй.",
  },
  birthday: {
    eyebrow: "Дурсамж",
    title: "Он жилийн агшнууд",
    empty: "Баяр тэмдэглэж буй хүний зургийг нэмээрэй. Эхний зураг урилгын нүүрэнд байрлана.",
  },
  haircut: {
    eyebrow: "Дурсамж",
    title: "Бидний бяцхан үр",
    empty: "Бяцхан үрийнхээ хөөрхөн зургуудыг нэмээрэй. Эхний зураг урилгын нүүрэнд байрлана.",
  },
};

const iconButton =
  "grid size-9 place-items-center rounded-full bg-neutral-950/55 text-white backdrop-blur-md transition hover:bg-neutral-950/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80";

interface GallerySectionProps {
  categoryId: CategoryId;
  headingFont: string;
  album: PhotoAlbum;
  /** Host preview: upload, reorder and delete. Guests only look (and see nothing without photos). */
  editable?: boolean;
}

/** Photo gallery: in-place upload for the host, a plain album for guests. */
export function GallerySection({ categoryId, headingFont, album, editable = true }: GallerySectionProps) {
  const { photos, isProcessing, error, add, remove, makeCover, clearError } = album;
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [viewIndex, setViewIndex] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const copy = COPY[categoryId];
  const canAdd = photos.length < MAX_PHOTOS;
  const hasCover = categoryId !== "new-year";
  const isStory = categoryId === "wedding";

  /** Wedding albums read like a story: a tall opener, then a staggered pair and a wide frame. */
  function frameClass(i: number) {
    if (!isStory) return i === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square";
    if (i === 0) return "col-span-2 aspect-[4/5] sm:aspect-[3/2]";
    const step = (i - 1) % 3;
    // A photo left without a partner takes the full width in the guests' view.
    if (step === 2 || (step === 0 && !editable && i === photos.length - 1)) return "col-span-2 aspect-[3/2]";
    return `aspect-[3/4] self-start ${step === 0 ? "mb-8" : "mt-8"}`;
  }

  const pick = () => inputRef.current?.click();

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setDragOver(false);
    if (event.dataTransfer.files.length) void add(event.dataTransfer.files);
  }

  if (!editable && photos.length === 0) return null;

  const dropHandlers = !editable ? {} : {
    onDragOver: (event: DragEvent) => {
      event.preventDefault();
      setDragOver(true);
    },
    onDragLeave: () => setDragOver(false),
    onDrop: handleDrop,
  };

  return (
    <RevealSection aria-labelledby="gallery-title">
      <SectionHeading id="gallery-title" eyebrow={copy.eyebrow} title={copy.title} headingFont={headingFont} />

      {editable && (
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ACCEPTED_TYPES}
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          if (event.target.files?.length) void add(event.target.files);
          event.target.value = ""; // allow picking the same file again
        }}
      />
      )}

      {photos.length === 0 && !isProcessing ? (
        /* ------------------------------ empty state ------------------------------ */
        <div
          {...dropHandlers}
          className={`relative rounded-3xl border-2 border-dashed px-6 py-10 text-center transition-colors sm:py-14 ${
            dragOver ? "border-(--inv-accent) bg-(--inv-accent)/10" : "border-(--inv-accent)/35 bg-(--inv-card)"
          }`}
        >
          {/* Three soft "polaroids" hint at what goes here */}
          <div aria-hidden className="mx-auto mb-7 flex h-24 w-48 items-end justify-center">
            {[-10, 0, 10].map((rotate, i) => (
              <span
                key={rotate}
                className="-mx-3 grid aspect-[4/5] w-16 place-items-center rounded-lg border border-(--inv-line) bg-(--inv-bg) shadow-md"
                style={{ rotate: `${rotate}deg`, translate: `0 ${i === 1 ? -10 : 0}px`, zIndex: i === 1 ? 1 : 0 }}
              >
                <span className="size-6 rounded-full bg-(--inv-accent)/20" />
              </span>
            ))}
          </div>
          <p className={`${headingFont} text-2xl`}>Зургаа нэмээд урилгаа амилуулаарай</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-(--inv-fg-2)">{copy.empty}</p>
          <button
            type="button"
            onClick={pick}
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-(--inv-accent) px-6 font-semibold text-(--inv-on-accent) shadow-lg shadow-black/10 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--inv-accent)/30 active:scale-[0.98]"
          >
            <ImagePlus className="size-5" aria-hidden />
            Зураг сонгох
          </button>
          <p className="mt-3 hidden text-xs text-(--inv-fg-2) sm:block">эсвэл зургаа энд чирж оруулна уу</p>
        </div>
      ) : (
        /* --------------------------------- grid --------------------------------- */
        <div {...dropHandlers} className={`rounded-3xl transition ${dragOver ? "ring-4 ring-(--inv-accent)/40" : ""}`}>
          <ul className={`grid grid-cols-2 gap-2 sm:gap-3 ${isStory ? "" : "sm:grid-cols-3"}`}>
            <AnimatePresence initial={false}>
              {photos.map((photo, i) => {
                const isCover = hasCover && i === 0;
                return (
                  <motion.li
                    key={photo.id}
                    layout
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className={`group relative overflow-hidden rounded-2xl bg-(--inv-card) shadow-sm ${frameClass(i)}`}
                  >
                    <button
                      type="button"
                      onClick={() => setViewIndex(i)}
                      aria-label={`${i + 1}-р зургийг томоор харах`}
                      className="absolute inset-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--inv-accent)/60 focus-visible:ring-inset"
                    >
                      <Image
                        src={photo.url}
                        alt=""
                        fill
                        unoptimized
                        sizes={i === 0 || isStory ? "(min-width: 640px) 45rem, 100vw" : "(min-width: 640px) 16rem, 50vw"}
                        className="object-cover transition duration-500 group-hover:scale-[1.03]"
                      />
                    </button>

                    {isCover && editable && (
                      <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-neutral-950/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                        <Star className="size-3 fill-current" aria-hidden />
                        Нүүр зураг
                      </span>
                    )}

                    {/* Edit controls – always visible (touch has no hover) */}
                    {editable && (
                    <div className="absolute top-2 right-2 flex gap-1.5">
                      {hasCover && !isCover && (
                        <button type="button" onClick={() => makeCover(photo.id)} aria-label="Нүүр зураг болгох" title="Нүүр зураг болгох" className={iconButton}>
                          <Star className="size-4" aria-hidden />
                        </button>
                      )}
                      <button type="button" onClick={() => remove(photo.id)} aria-label="Зургийг устгах" title="Устгах" className={iconButton}>
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>
                    )}
                  </motion.li>
                );
              })}

              {isProcessing && (
                <motion.li
                  key="processing"
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid aspect-square place-items-center rounded-2xl border border-(--inv-line) bg-(--inv-card) text-(--inv-fg-2)"
                >
                  <span className="flex flex-col items-center gap-2 text-xs" role="status">
                    <Loader2 className="size-6 animate-spin text-(--inv-accent)" aria-hidden />
                    Боловсруулж байна…
                  </span>
                </motion.li>
              )}

              {editable && canAdd && !isProcessing && (
                <motion.li key="add" layout className="aspect-square">
                  <button
                    type="button"
                    onClick={pick}
                    className="flex size-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-(--inv-accent)/40 text-sm font-medium text-(--inv-accent) transition hover:bg-(--inv-accent)/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--inv-accent)/30"
                  >
                    <ImagePlus className="size-6" aria-hidden />
                    Зураг нэмэх
                    <span className="text-xs font-normal text-(--inv-fg-2)">
                      {photos.length}/{MAX_PHOTOS}
                    </span>
                  </button>
                </motion.li>
              )}
            </AnimatePresence>
          </ul>
        </div>
      )}

      {error && (
        <div role="alert" className="mt-4 flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-(--inv-fg)">
          <p className="flex-1">{error}</p>
          <button type="button" onClick={clearError} aria-label="Мэдэгдлийг хаах" className="-m-1 grid size-8 shrink-0 place-items-center rounded-full hover:bg-red-500/10">
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}

      {editable && (
        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-(--inv-fg-2)">
          <Lock className="size-3.5 shrink-0" aria-hidden />
          Зургууд урилгаа нийтлэх хүртэл зөвхөн таны төхөөрөмж дээр байна.
        </p>
      )}

      <PhotoLightbox photos={photos} index={viewIndex} onIndexChange={setViewIndex} />
    </RevealSection>
  );
}
