"use client";

import { isHaircutLayout, isHousewarmingLayout } from "@/lib/theme";
import type { InvitationTemplate } from "@/types/invitation";
import { Blessing } from "./haircut/Blessing";
import { HousewarmingBlessing } from "./housewarming/HousewarmingBlessing";
import { CornerFlourish, Parallax } from "./editorial";
import { EditButton, Ornament, RevealSection } from "./primitives";

export function MessageSection({ template, onEdit }: { template: InvitationTemplate; onEdit?: () => void }) {
  const { theme, sampleData } = template;

  return (
    <RevealSection id="invitation-message" aria-labelledby="invitation-message-title" className="scroll-mt-8 text-center">
      <h2 id="invitation-message-title" className="sr-only">
        Урилгын үг
      </h2>
      <Parallax className="absolute top-6 left-3 size-24 sm:size-32">
        <CornerFlourish className="size-full opacity-60" />
      </Parallax>
      <p className="text-[11px] tracking-[0.25em] uppercase opacity-70">Урилга</p>
      <p className="font-serif mx-auto mt-8 max-w-xl text-[1.4rem] leading-[1.6] text-pretty whitespace-pre-line lining-nums sm:text-3xl sm:leading-[1.5]">
        {sampleData.message}
      </p>

      {template.categoryId === "haircut" && (
        <Blessing
          layout={theme.layout && isHaircutLayout(theme.layout) ? theme.layout : "heritage"}
          text={template.sampleData.blessing}
        />
      )}
      {template.categoryId === "housewarming" && (
        <HousewarmingBlessing
          layout={theme.layout && isHousewarmingLayout(theme.layout) ? theme.layout : "keys"}
          text={template.sampleData.blessing}
        />
      )}

      <Ornament className="mt-12" />
      <p className="mt-8 text-[11px] tracking-[0.25em] uppercase opacity-70">Хүндэтгэсэн</p>
      <p className="font-serif mt-2 text-3xl italic">{sampleData.hosts}</p>
      {onEdit && <EditButton onClick={onEdit} label="Урилгын үг засах" className="mt-8" />}
    </RevealSection>
  );
}
