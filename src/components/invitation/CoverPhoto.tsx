"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import type { ReactNode } from "react";
import type { InvitationPhoto } from "@/types/invitation";
import { CoverActions } from "./CoverControls";
import { heroItem } from "./primitives";

/** The host's cover photo: an arch for weddings, a circle otherwise. Sized by viewport height too, for landscape phones. */
export function CoverPhoto({
  photo,
  alt,
  shape,
  children,
}: {
  photo: InvitationPhoto;
  alt: string;
  shape: "arch" | "circle";
  children?: ReactNode;
}) {
  // Arch: a true semicircle on top of a 4:5 box (radius = half the width = 40% of the height).
  // `rounded-t-full` would use an infinite radius, which makes the browser shrink the bottom corners to 0.
  const frame =
    shape === "arch"
      ? "aspect-[4/5] h-[clamp(10rem,30dvh,21rem)] rounded-t-[50%_40%] rounded-b-3xl"
      : "size-[clamp(8rem,min(42vw,26dvh),13rem)] rounded-full";
  const outline = shape === "arch" ? "rounded-t-[50%_40%] rounded-b-[2.1rem]" : "rounded-full";
  return (
    <motion.div variants={heroItem} className="relative mx-auto mb-8 w-fit">
      <span aria-hidden className={`absolute -inset-2.5 border border-(--inv-accent)/45 ${outline}`} />
      <div className={`relative overflow-hidden bg-(--inv-card) shadow-[0_24px_48px_-20px_rgb(0_0_0/0.45)] ${frame}`}>
        <Image src={photo.url} alt={alt} fill unoptimized priority sizes="21rem" className="object-cover" />
      </div>
      {children}
      <CoverActions />
    </motion.div>
  );
}
