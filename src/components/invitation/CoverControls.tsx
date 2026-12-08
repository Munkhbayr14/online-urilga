"use client";

import { Camera, Loader2, Trash2 } from "lucide-react";
import { createContext, use } from "react";
import { ACCEPTED_TYPES } from "@/hooks/usePhotoAlbums";

/**
 * The host's controls for the front photo, right on the invitation. Provided
 * only in the host's preview: guests get no context and see nothing.
 */
export const CoverControls = createContext<{
  set: (file: File) => Promise<void>;
  remove: () => void;
  hasCover: boolean;
  busy: boolean;
} | null>(null);

/** A button that opens the device's photo picker. */
export function PickPhoto({ onPick, className, children }: { onPick: (file: File) => void; className: string; children: React.ReactNode }) {
  return (
    <label className={`cursor-pointer has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-current/30 ${className}`}>
      <input
        type="file"
        accept={ACCEPTED_TYPES}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onPick(file);
          event.target.value = ""; // allow picking the same file again
        }}
      />
      {children}
    </label>
  );
}

const iconButton =
  "grid size-9 place-items-center rounded-full text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80";

/** Where the front photo goes, before there is one. */
export function CoverPlaceholder() {
  const controls = use(CoverControls);
  if (!controls || controls.hasCover) return null;
  return (
    <PickPhoto
      onPick={controls.set}
      className="mx-auto mb-6 flex size-28 flex-col items-center justify-center gap-2 rounded-full bg-(--inv-accent)/12 text-center text-[11px] leading-tight font-semibold text-(--inv-accent) transition hover:bg-(--inv-accent)/20 short:size-20"
    >
      {controls.busy ? <Loader2 className="size-6 animate-spin" aria-hidden /> : <Camera className="size-6" aria-hidden />}
      <span>
        Нүүр зураг
        <br />
        нэмэх
      </span>
    </PickPhoto>
  );
}

/** Change or remove: a small glass capsule in the photo's lower right corner. */
export function CoverActions({ className = "absolute right-1 bottom-1 z-10" }: { className?: string }) {
  const controls = use(CoverControls);
  if (!controls) return null;
  return (
    <div className={`flex items-center gap-0.5 rounded-full bg-neutral-950/55 p-1 shadow-lg ring-1 ring-white/15 backdrop-blur-md ${className}`}>
      <PickPhoto onPick={controls.set} className={iconButton}>
        <span className="sr-only">Нүүр зураг солих</span>
        {controls.busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Camera className="size-4" aria-hidden />}
      </PickPhoto>
      <span aria-hidden className="h-4 w-px bg-white/25" />
      <button type="button" onClick={controls.remove} aria-label="Нүүр зургийг устгах" title="Устгах" className={iconButton}>
        <Trash2 className="size-4" aria-hidden />
      </button>
    </div>
  );
}
