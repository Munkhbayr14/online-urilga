"use client";

import { fontClass, isHaircutLayout } from "@/lib/theme";
import type { InvitationTemplate } from "@/types/invitation";
import { Blessing } from "./haircut/Blessing";
import { EditButton, Ornament, RevealSection } from "./primitives";

export function MessageSection({ template, onEdit }: { template: InvitationTemplate; onEdit?: () => void }) {
  const { theme, sampleData } = template;
  const headingFont = fontClass[theme.fontFamily];

  return (
    <RevealSection id="invitation-message" aria-labelledby="invitation-message-title" className="scroll-mt-8 text-center">
      <h2 id="invitation-message-title" className="sr-only">
        Урилгын үг
      </h2>
      <p className={`${headingFont} mx-auto max-w-2xl text-xl leading-relaxed text-balance whitespace-pre-line sm:text-2xl sm:leading-relaxed`}>
        {sampleData.message}
      </p>

      {template.categoryId === "haircut" && (
        <Blessing
          layout={theme.layout && isHaircutLayout(theme.layout) ? theme.layout : "heritage"}
          text={template.sampleData.blessing}
        />
      )}

      <Ornament className="mt-12" />
      <p className="mt-6 text-sm text-(--inv-fg-2)">Хүндэтгэсэн,</p>
      <p className={`${headingFont} mt-1 text-xl`}>{sampleData.hosts}</p>
      {onEdit && <EditButton onClick={onEdit} label="Урилгын үг засах" className="mt-8" />}
    </RevealSection>
  );
}
