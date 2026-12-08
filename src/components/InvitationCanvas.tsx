"use client";

import type { PhotoAlbum } from "@/hooks/usePhotoAlbums";
import { getEventDateParts } from "@/lib/date";
import { fontClass, themeToCssVars } from "@/lib/theme";
import type { EditorSection, InvitationPhoto, InvitationTemplate } from "@/types/invitation";
import { Countdown } from "./invitation/Countdown";
import { CoverControls } from "./invitation/CoverControls";
import { EventDetails } from "./invitation/EventDetails";
import { GallerySection } from "./invitation/GallerySection";
import { CornerFlourish, Grain, Parallax, Reveal } from "./invitation/editorial";
import { Hero } from "./invitation/Hero";
import { MessageSection } from "./invitation/MessageSection";
import { MotifContext, Ornament } from "./invitation/primitives";
import { RsvpSection } from "./invitation/RsvpSection";
import { ScheduleSection } from "./invitation/ScheduleSection";

/**
 * The full invitation page for one template. Pure presentation: all colours
 * come from the template theme (as CSS variables) and all copy from its
 * `sampleData`, so a customised invitation can later reuse this as-is.
 * `onEdit` (host preview only) adds "edit this part" buttons and photo upload;
 * without it this is the guests' view.
 */
export function InvitationCanvas({
  template,
  album,
  cover,
  onEdit,
  rsvpEndpoint,
}: {
  /** The front photo to show. */
  cover?: InvitationPhoto;
  template: InvitationTemplate;
  album: PhotoAlbum;
  onEdit?: (section: EditorSection) => void;
  /** Published invitations send guests' answers here. */
  rsvpEndpoint?: string;
}) {
  const { theme, sampleData } = template;
  const headingFont = fontClass[theme.fontFamily];
  const { timestamp } = getEventDateParts(sampleData.eventDate);
  const isNewYear = template.categoryId === "new-year";
  const { layout } = theme;
  // The New Year designs are typographic: they have no place for a front photo.
  const coverControls =
    onEdit && !isNewYear
      ? { set: album.setCover, remove: album.removeCover, hasCover: Boolean(cover), busy: album.isProcessing }
      : null;

  return (
    <MotifContext value={theme.motif}>
      <article style={themeToCssVars(theme)} className="relative min-h-svh bg-(--inv-bg) font-sans text-(--inv-fg)">
        <CoverControls value={coverControls}>
          <Hero template={template} cover={cover} onEdit={onEdit && (() => onEdit("main"))} />
        </CoverControls>

        <div
          style={{
            background: `linear-gradient(180deg, ${theme.bgSecondary} 0%, ${theme.bgPrimary} 18rem)`,
          }}
        >
          <MessageSection template={template} onEdit={onEdit && (() => onEdit("message"))} />
          <GallerySection
            categoryId={template.categoryId}
            album={album}
            editable={Boolean(onEdit)}
          />
          <Countdown
            categoryId={template.categoryId}
            eventTimestamp={timestamp}
            headingFont={headingFont}
            layout={layout}
          />
          <EventDetails template={template} onEdit={onEdit && (() => onEdit("when"))} />
          <ScheduleSection
            schedule={sampleData.schedule}
            headingFont={headingFont}
            onEdit={onEdit && (() => onEdit("schedule"))}
            layout={layout}
            title={isNewYear || layout === "neon" ? "Үдэшлэгийн хөтөлбөр" : undefined}
          />
          <RsvpSection rsvpDeadline={sampleData.rsvpDeadline} endpoint={rsvpEndpoint} />
        </div>

        <footer
          className="relative overflow-hidden px-6 pt-24 text-center"
          style={{
            paddingBottom: "calc(var(--dock-h-full, var(--dock-h, 0px)) + 3.5rem)",
          }}
        >
          <Parallax className="absolute top-4 left-3 size-24 sm:size-36">
            <CornerFlourish className="size-full opacity-60" />
          </Parallax>
          <Parallax distance={18} className="absolute top-4 right-3 size-24 sm:size-36">
            <CornerFlourish className="size-full -scale-x-100 opacity-60" />
          </Parallax>
          <Ornament />
          <p className="font-serif mx-auto mt-10 max-w-2xl text-5xl leading-[0.95] font-light tracking-tight text-balance md:text-7xl">
            <Reveal>Та бүхнийгээ урьж байна</Reveal>
          </p>
          <p className="font-serif mt-6 text-2xl text-(--inv-fg-2) italic">{sampleData.hosts}</p>
          <p className="mt-16 text-[11px] tracking-[0.25em] uppercase opacity-60">Онлайн Урилга</p>
        </footer>

        <Grain />
      </article>
    </MotifContext>
  );
}
