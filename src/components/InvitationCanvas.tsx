"use client";

import type { PhotoAlbum } from "@/hooks/usePhotoAlbums";
import { getEventDateParts } from "@/lib/date";
import { fontClass, themeToCssVars } from "@/lib/theme";
import type { EditorSection, InvitationTemplate } from "@/types/invitation";
import { Countdown } from "./invitation/Countdown";
import { EventDetails } from "./invitation/EventDetails";
import { GallerySection } from "./invitation/GallerySection";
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
  onEdit,
  rsvpEndpoint,
}: {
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

  return (
    <MotifContext value={theme.motif}>
      <article style={themeToCssVars(theme)} className="relative min-h-svh bg-(--inv-bg) font-sans text-(--inv-fg)">
        <Hero template={template} cover={album.photos[0]} onEdit={onEdit && (() => onEdit("main"))} />

        <div
          style={{
            background: `linear-gradient(180deg, ${theme.bgSecondary} 0%, ${theme.bgPrimary} 18rem)`,
          }}
        >
          <MessageSection template={template} onEdit={onEdit && (() => onEdit("message"))} />
          <GallerySection
            categoryId={template.categoryId}
            headingFont={headingFont}
            album={album}
            editable={Boolean(onEdit)}
          />
          <Countdown
            categoryId={template.categoryId}
            eventTimestamp={timestamp}
            headingFont={headingFont}
            layout={layout}
          />
          <EventDetails template={template} headingFont={headingFont} onEdit={onEdit && (() => onEdit("when"))} />
          <ScheduleSection
            schedule={sampleData.schedule}
            headingFont={headingFont}
            onEdit={onEdit && (() => onEdit("schedule"))}
            layout={layout}
            title={isNewYear || layout === "neon" ? "Үдэшлэгийн хөтөлбөр" : undefined}
          />
          <RsvpSection rsvpDeadline={sampleData.rsvpDeadline} headingFont={headingFont} endpoint={rsvpEndpoint} />
        </div>

        <footer
          className="px-6 pt-10 text-center"
          style={{
            paddingBottom: "calc(var(--dock-h-full, var(--dock-h, 0px)) + 2.5rem)",
          }}
        >
          <Ornament />
          <p className={`${headingFont} mt-6 text-2xl`}>Та бүхнийгээ хүлээж байна</p>
          <p className="mt-2 text-sm text-(--inv-fg-2)">{sampleData.hosts}</p>
          <p className="mt-10 text-xs tracking-[0.2em] text-(--inv-fg-2)/70 uppercase">Онлайн Урилга</p>
        </footer>
      </article>
    </MotifContext>
  );
}
