"use client";

import { Camera, ImagePlus, Loader2, Trash2 } from "lucide-react";
import Image from "next/image";
import type { PhotoAlbum } from "@/hooks/usePhotoAlbums";
import type { InvitationPhoto } from "@/types/invitation";
import { PickPhoto } from "../invitation/CoverControls";

/** The editor's field for the front photo, separate from the gallery. */
export function CoverField({ album, cover }: { album: PhotoAlbum; cover?: InvitationPhoto }) {
  const { setCover, removeCover, isProcessing, error } = album;
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium">
        Нүүр зураг <span className="font-normal text-neutral-400">заавал биш</span>
      </p>
      {cover ? (
        <div className="flex items-center gap-4 rounded-2xl bg-neutral-50 p-3">
          <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-neutral-200">
            <Image src={cover.url} alt="Нүүр зураг" fill unoptimized sizes="5rem" className="object-cover" />
          </div>
          <div className="flex flex-wrap gap-2">
            <PickPhoto
              onPick={setCover}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-neutral-950 px-4 text-xs font-semibold text-white transition hover:bg-neutral-800"
            >
              {isProcessing ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Camera className="size-3.5" aria-hidden />}
              Солих
            </PickPhoto>
            <button
              type="button"
              onClick={removeCover}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-neutral-600 transition hover:bg-neutral-200"
            >
              <Trash2 className="size-3.5" aria-hidden />
              Устгах
            </button>
          </div>
        </div>
      ) : (
        <PickPhoto
          onPick={setCover}
          className="flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-2xl bg-neutral-100 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-200"
        >
          {isProcessing ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <ImagePlus className="size-5" aria-hidden />}
          Нүүр зураг оруулах
        </PickPhoto>
      )}
      <p className="mt-1.5 text-xs text-neutral-500">Урилгын хамгийн дээр, нэрийн хамт гарна. Цомгийн зургуудаас тусдаа.</p>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
