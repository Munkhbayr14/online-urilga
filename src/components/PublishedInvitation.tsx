"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useInvitationAudio } from "@/hooks/useInvitationAudio";
import type { PhotoAlbum } from "@/hooks/usePhotoAlbums";
import type { InvitationPhoto, InvitationTemplate } from "@/types/invitation";
import { EnvelopeIntro } from "./EnvelopeIntro";
import { FallingLayer } from "./FallingLayer";
import { InvitationCanvas } from "./InvitationCanvas";
import { MusicToggle } from "./MusicToggle";

const noop = () => {};

/** What a guest sees at /i/[slug]: the sealed envelope, then the invitation with its music. */
export function PublishedInvitation({
  template,
  cover,
  photos,
  slug,
}: {
  template: InvitationTemplate;
  cover?: InvitationPhoto;
  photos: InvitationPhoto[];
  slug: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const audio = useInvitationAudio();
  const { theme, sampleData } = template;

  const album = useMemo<PhotoAlbum>(
    () => ({
      photos,
      cover,
      setCover: async () => {},
      removeCover: noop,
      isProcessing: false,
      error: null,
      add: async () => {},
      remove: noop,
      clearError: noop,
      move: noop,
    }),
    [photos, cover],
  );

  // The sealed envelope fills the screen; the page scrolls once it is open.
  useEffect(() => {
    const root = document.documentElement;
    root.style.overflow = isOpen ? "" : "hidden";
    return () => {
      root.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    document.body.style.backgroundColor = theme.bgPrimary;
  }, [theme.bgPrimary]);

  // Inside the tap that opens the envelope: browsers allow audio to start here.
  const handleOpenStart = useCallback(() => audio.play(sampleData.mp3Url), [audio, sampleData.mp3Url]);
  const handleOpened = useCallback(() => setIsOpen(true), []);

  return (
    <>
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

      <main>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <InvitationCanvas template={template} album={album} cover={cover} rsvpEndpoint={`/api/i/${slug}/rsvp`} />
          </motion.div>
        )}
      </main>

      <AnimatePresence>
        {!isOpen && (
          <EnvelopeIntro key="envelope" template={template} onOpenStart={handleOpenStart} onOpened={handleOpened} />
        )}
      </AnimatePresence>

      <FallingLayer theme={theme} />
    </>
  );
}
