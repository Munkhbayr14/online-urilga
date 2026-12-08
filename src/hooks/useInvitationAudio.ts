"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface InvitationAudio {
  isPlaying: boolean;
  /** True once the current track failed to load/play. */
  hasError: boolean;
  /** Start (or resume) playback, optionally switching track first; "" means silence. Call from a user gesture. */
  play: (src?: string) => void;
  pause: () => void;
  toggle: () => void;
  /** Swap the track, keeping the current play/pause state. */
  setTrack: (src: string) => void;
}

/**
 * One persistent HTMLAudioElement for the whole showcase.
 *
 * Re-using a single element matters on iOS Safari: once it has been started
 * from a tap, later `play()` calls on the same element (even after changing
 * `src`) are allowed, which makes template switching with music seamless.
 */
export function useInvitationAudio(volume = 0.6): InvitationAudio {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.loop = true;
    audio.preload = "none";
    audio.volume = volume;
    audioRef.current = audio;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      // An empty src (after cleanup) also fires "error" – ignore that case.
      if (!audio.getAttribute("src")) return;
      setHasError(true);
      setIsPlaying(false);
    };
    // Don't keep playing in a background tab.
    const onVisibility = () => {
      if (document.visibilityState === "hidden") audio.pause();
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onError);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onError);
      document.removeEventListener("visibilitychange", onVisibility);
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audioRef.current = null;
    };
  }, [volume]);

  const applySrc = useCallback((audio: HTMLAudioElement, src: string) => {
    if (audio.getAttribute("src") === src) return false;
    audio.setAttribute("src", src);
    setHasError(false);
    return true;
  }, []);

  const play = useCallback(
    (src?: string) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (src === "") {
        audio.pause();
        return;
      }
      if (src) applySrc(audio, src);
      if (!audio.getAttribute("src")) return;
      audio.play().catch(() => {
        // Autoplay blocked or network error – leave UI in "paused" state.
        setIsPlaying(false);
      });
    },
    [applySrc],
  );

  const pause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) play();
    else audio.pause();
  }, [play]);

  const setTrack = useCallback(
    (src: string) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (!src) {
        audio.pause();
        return;
      }
      const wasPlaying = !audio.paused;
      if (applySrc(audio, src) && wasPlaying) play();
    },
    [applySrc, play],
  );

  return useMemo(
    () => ({ isPlaying, hasError, play, pause, toggle, setTrack }),
    [isPlaying, hasError, play, pause, toggle, setTrack],
  );
}
