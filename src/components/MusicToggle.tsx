"use client";

import { motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";

interface MusicToggleProps {
  isPlaying: boolean;
  hasError: boolean;
  accentColor: string;
  trackTitle: string;
  onToggle: () => void;
}

/** Floating vinyl record: spins while music plays, tap to mute/unmute. */
export function MusicToggle({ isPlaying, hasError, accentColor, trackTitle, onToggle }: MusicToggleProps) {
  const label = hasError
    ? "Хөгжим ачаалж чадсангүй"
    : isPlaying
      ? "Хөгжмийг унтраах"
      : "Хөгжмийг асаах";

  return (
    <motion.div
      className="fixed top-[max(0.75rem,env(safe-area-inset-top))] right-[calc(max(0.75rem,env(safe-area-inset-right))+var(--editor-w,0px))] z-50 flex items-center gap-2 sm:top-[max(1.25rem,env(safe-area-inset-top))] sm:right-[calc(max(1.5rem,env(safe-area-inset-right))+var(--editor-w,0px))]"
      initial={{ opacity: 0, scale: 0.6, rotate: -30 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      exit={{ opacity: 0, scale: 0.6 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      <span className="hidden max-w-[12rem] truncate rounded-full border border-white/10 bg-neutral-950/80 px-3 py-1.5 text-xs text-white/80 backdrop-blur-xl md:block short:hidden">
        {isPlaying ? "♪ " : ""}
        {trackTitle}
      </span>

      <button
        type="button"
        onClick={onToggle}
        disabled={hasError}
        aria-label={label}
        aria-pressed={isPlaying}
        title={label}
        className="relative grid size-11 place-items-center rounded-full shadow-xl shadow-black/30 ring-1 ring-white/15 transition hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50 active:scale-95 disabled:opacity-50 sm:size-14"
      >
        {/* Record */}
        <span
          aria-hidden
          className="absolute inset-0 animate-[vinyl-spin_3.5s_linear_infinite] rounded-full motion-reduce:animate-none"
          style={{
            animationPlayState: isPlaying ? "running" : "paused",
            background:
              "repeating-radial-gradient(circle at center, #111 0 1.5px, #1c1c1c 1.5px 3px), radial-gradient(circle at center, #222, #000)",
          }}
        >
          {/* Sheen */}
          <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_45deg,transparent_0deg,rgb(255_255_255/0.18)_40deg,transparent_90deg,transparent_180deg,rgb(255_255_255/0.12)_220deg,transparent_270deg)]" />
          {/* Label */}
          <span
            className="absolute inset-[32%] rounded-full ring-2 ring-black/40"
            style={{ background: accentColor }}
          >
            <span className="absolute inset-[38%] rounded-full bg-neutral-950" />
          </span>
        </span>

        {/* State badge */}
        <span className="absolute -right-0.5 -bottom-0.5 grid size-5 place-items-center rounded-full bg-white text-neutral-900 shadow ring-2 ring-neutral-950/10">
          {isPlaying ? <Volume2 className="size-3" aria-hidden /> : <VolumeX className="size-3" aria-hidden />}
        </span>
      </button>
    </motion.div>
  );
}
