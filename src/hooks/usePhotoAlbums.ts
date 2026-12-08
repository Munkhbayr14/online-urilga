"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CategoryId, InvitationPhoto } from "@/types/invitation";

export const MAX_PHOTOS = 12;
/** Longest edge after resizing – sharp on retina phones, light enough to keep a dozen in memory. */
const MAX_EDGE = 1600;
const MAX_INPUT_BYTES = 30 * 1024 * 1024;
/** Listing only these makes iOS hand over HEIC photos already converted to JPEG. */
export const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp";

export interface PhotoAlbum {
  photos: InvitationPhoto[];
  isProcessing: boolean;
  error: string | null;
  add: (files: Iterable<File>) => Promise<void>;
  remove: (id: string) => void;
  makeCover: (id: string) => void;
  clearError: () => void;
}

type Albums = Partial<Record<CategoryId, InvitationPhoto[]>>;

// crypto.randomUUID() needs a secure context, which a phone testing over LAN (http://192.168…) lacks.
let photoSeq = 0;

async function decode(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => {} };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Decode, respect EXIF rotation, downscale and re-encode as JPEG. */
async function resize(file: File): Promise<Omit<InvitationPhoto, "id" | "name">> {
  const image = await decode(file);
  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));
    const width = Math.round(image.width * scale);
    const height = Math.round(image.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.fillStyle = "#ffffff"; // transparent PNGs → white, not black
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image.source, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
    if (!blob) throw new Error("Encoding failed");
    return { url: URL.createObjectURL(blob), width, height };
  } finally {
    image.close();
  }
}

/**
 * Photos per event category, kept on the device only (Phase 1 has no backend).
 * The first photo of an album is its cover.
 */
export function usePhotoAlbums(categoryId: CategoryId): PhotoAlbum {
  const [albums, setAlbums] = useState<Albums>({});
  const [pending, setPending] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const albumsRef = useRef(albums);
  const liveUrls = useRef(new Set<string>());

  useEffect(() => {
    albumsRef.current = albums;
  }, [albums]);

  // Free every object URL when the page goes away.
  useEffect(() => {
    const urls = liveUrls.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  const add = useCallback(
    async (input: Iterable<File>) => {
      setError(null);
      const files = Array.from(input);
      const room = MAX_PHOTOS - (albumsRef.current[categoryId]?.length ?? 0);
      const problems: string[] = [];

      if (room <= 0) {
        setError(`Нэг урилгад ${MAX_PHOTOS} хүртэл зураг оруулах боломжтой.`);
        return;
      }
      const candidates = files.filter((file) => {
        if (!file.type.startsWith("image/")) {
          problems.push(`«${file.name}» зураг биш байна.`);
          return false;
        }
        if (file.size > MAX_INPUT_BYTES) {
          problems.push(`«${file.name}» хэт том байна (30MB хүртэл).`);
          return false;
        }
        return true;
      });
      if (candidates.length > room) problems.push(`Зөвхөн эхний ${room} зургийг нэмлээ (дээд тал нь ${MAX_PHOTOS}).`);
      const accepted = candidates.slice(0, room);

      setPending((n) => n + accepted.length);
      const added: InvitationPhoto[] = [];
      for (const file of accepted) {
        try {
          const resized = await resize(file);
          liveUrls.current.add(resized.url);
          added.push({ ...resized, id: `photo-${++photoSeq}`, name: file.name });
        } catch {
          problems.push(`«${file.name}» зургийг уншиж чадсангүй. JPG эсвэл PNG хэлбэрээр оруулна уу.`);
        } finally {
          setPending((n) => n - 1);
        }
      }

      if (added.length) {
        setAlbums((prev) => ({ ...prev, [categoryId]: [...(prev[categoryId] ?? []), ...added] }));
      }
      if (problems.length) setError(problems.join(" "));
    },
    [categoryId],
  );

  const remove = useCallback(
    (id: string) => {
      const photo = albumsRef.current[categoryId]?.find((p) => p.id === id);
      if (!photo) return;
      setAlbums((prev) => ({ ...prev, [categoryId]: (prev[categoryId] ?? []).filter((p) => p.id !== id) }));
      // An already-decoded <img> keeps painting after revoke, so exit animations stay intact.
      URL.revokeObjectURL(photo.url);
      liveUrls.current.delete(photo.url);
    },
    [categoryId],
  );

  const makeCover = useCallback(
    (id: string) => {
      setAlbums((prev) => {
        const list = prev[categoryId] ?? [];
        const photo = list.find((p) => p.id === id);
        if (!photo) return prev;
        return { ...prev, [categoryId]: [photo, ...list.filter((p) => p.id !== id)] };
      });
    },
    [categoryId],
  );

  const clearError = useCallback(() => setError(null), []);
  const photos = albums[categoryId];

  return useMemo(
    () => ({ photos: photos ?? [], isProcessing: pending > 0, error, add, remove, makeCover, clearError }),
    [photos, pending, error, add, remove, makeCover, clearError],
  );
}
