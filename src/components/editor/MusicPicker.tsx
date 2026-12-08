"use client";

import { Pause, Play, VolumeX } from "lucide-react";
import { useId, useState } from "react";
import { musicTracks, NO_MUSIC } from "@/data/music";
import { getTemplateById } from "@/data/templates";
import type { InvitationAudio } from "@/hooks/useInvitationAudio";
import type { ContentPatch } from "@/hooks/useInvitationContent";
import type { InvitationTemplate } from "@/types/invitation";

interface Option {
  /** undefined: follow the design's own track. */
  id: string | undefined;
  title: string;
  /** "" plays nothing. */
  url: string;
}

/** Choose the invitation's track from the ready-made list, listening as you go. */
export function MusicPicker({
  template,
  audio,
  onChange,
}: {
  template: InvitationTemplate;
  audio: InvitationAudio;
  onChange: (patch: ContentPatch) => void;
}) {
  const name = useId();
  const { musicId, mp3Url } = template.sampleData;
  // What this panel last asked the player for; until then it holds the invitation's own track.
  const [heard, setHeard] = useState<string | null>(null);
  const loaded = heard ?? mp3Url;

  const design = getTemplateById(template.id)!.sampleData;
  const options: Option[] = [
    { id: undefined, title: `Загварын ая (${design.musicTitle})`, url: design.mp3Url },
    ...musicTracks,
    { id: NO_MUSIC, title: "Хөгжимгүй", url: "" },
  ];

  function listen(url: string) {
    setHeard(url);
    audio.play(url);
  }

  return (
    <div>
      <ul role="radiogroup" aria-label="Хөгжим" className="max-h-72 overflow-y-auto rounded-2xl border border-neutral-200">
        {options.map((option) => {
          const selected = musicId === option.id;
          const playing = audio.isPlaying && option.url !== "" && loaded === option.url;
          return (
            <li key={option.id ?? "design"} className={`flex items-center gap-2 border-b border-neutral-100 pr-2 last:border-b-0 ${selected ? "bg-neutral-100" : ""}`}>
              <label className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 px-3 py-2 text-sm">
                <input
                  type="radio"
                  name={name}
                  checked={selected}
                  onChange={() => {
                    onChange({ musicId: option.id });
                    listen(option.url);
                  }}
                  className="size-4 shrink-0 accent-neutral-950"
                />
                <span className={`min-w-0 break-words ${selected ? "font-semibold" : ""}`}>{option.title}</span>
              </label>
              {option.url ? (
                <button
                  type="button"
                  onClick={() => (playing ? audio.pause() : listen(option.url))}
                  aria-label={`${option.title}: ${playing ? "зогсоох" : "сонсох"}`}
                  className="grid size-9 shrink-0 place-items-center rounded-full text-neutral-700 transition hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-300"
                >
                  {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
                </button>
              ) : (
                <VolumeX className="mx-2.5 size-4 shrink-0 text-neutral-400" aria-hidden />
              )}
            </li>
          );
        })}
      </ul>
      {audio.hasError && (
        <p role="alert" className="mt-2 text-xs text-red-700">
          Энэ аяыг ачаалж чадсангүй. Интернэтээ шалгах эсвэл өөр ая сонгоно уу.
        </p>
      )}
    </div>
  );
}
