"use client";

import { motion, useAnimate, useIsPresent, useReducedMotion } from "framer-motion";
import { MailOpen } from "lucide-react";
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { withAlpha } from "@/lib/color";
import { formatDotDate, getEventDateParts } from "@/lib/date";
import { envelopePalette, fontClass, motifStyle, themeToCssVars } from "@/lib/theme";
import type { InvitationTemplate } from "@/types/invitation";

export interface EnvelopeIntroHandle {
  /** Programmatically run the opening sequence (e.g. from the "Дахин нээх" button). */
  open: () => void;
}

interface EnvelopeIntroProps {
  template: InvitationTemplate;
  /** Called synchronously inside the user gesture – start audio here. */
  onOpenStart: () => void;
  /** Called once the opening animation has finished. */
  onOpened: () => void;
  ref?: Ref<EnvelopeIntroHandle>;
}

const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

// Geometry (percent of envelope height): where the flap tip / pocket "V" sit.
const FLAP_TIP = 56;
const POCKET_TIP = 52;

function cardHeadline(template: InvitationTemplate): string {
  switch (template.categoryId) {
    case "wedding":
      return `${template.sampleData.bride} & ${template.sampleData.groom}`;
    case "new-year":
      return template.sampleData.galaTitle;
    case "birthday":
      return template.sampleData.celebrant;
    case "haircut":
      return template.sampleData.childName;
  }
}

export function EnvelopeIntro({ template, onOpenStart, onOpened, ref }: EnvelopeIntroProps) {
  const { theme, sampleData } = template;
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion();
  const isPresent = useIsPresent();
  const presentRef = useRef(isPresent);
  const openingRef = useRef(false);
  const [isOpening, setIsOpening] = useState(false);

  useEffect(() => {
    presentRef.current = isPresent;
  }, [isPresent]);

  const palette = envelopePalette(theme);
  const date = getEventDateParts(sampleData.eventDate);
  const headingFont = fontClass[theme.fontFamily];

  const runSequence = useCallback(async () => {
    if (reduceMotion) {
      onOpened();
      return;
    }
    animate("[data-hint]", { opacity: 0, y: 12 }, { duration: 0.3 });
    animate("[data-pulse]", { opacity: 0 }, { duration: 0.2 });
    await animate(
      "[data-seal]",
      { scale: [1, 1.12, 0.4], rotate: [0, -6, 14], opacity: [1, 1, 0] },
      { duration: 0.5, ease: "easeIn" },
    );
    animate("[data-heading]", { opacity: 0, y: -16 }, { duration: 0.5 });
    animate("[data-flap-shadow]", { opacity: 0 }, { duration: 0.3 });
    await animate("[data-flap]", { rotateX: 180 }, { duration: 0.8, ease: EASE_IN_OUT });

    // Once fully open the flap sits behind the rising card.
    const flap = scope.current?.querySelector<HTMLElement>("[data-flap]");
    if (flap) flap.style.zIndex = "5";

    await animate("[data-card]", { y: "-58%" }, { duration: 0.9, ease: EASE_OUT });
    await animate("[data-card]", { scale: 1.04 }, { duration: 0.25, ease: "easeOut" });

    // Template may have been switched mid-animation; don't open the new one.
    if (presentRef.current) onOpened();
  }, [animate, onOpened, reduceMotion, scope]);

  const open = useCallback(() => {
    if (openingRef.current) return;
    openingRef.current = true;
    setIsOpening(true);
    onOpenStart();
    void runSequence();
  }, [onOpenStart, runSequence]);

  useImperativeHandle(ref, () => ({ open }), [open]);

  return (
    <motion.section
      ref={scope}
      aria-label="Урилгын дугтуй"
      className="fixed inset-0 right-[var(--editor-w,0px)] z-40 flex flex-col items-center justify-center overflow-hidden px-6 pt-[max(4.5rem,calc(env(safe-area-inset-top)+3.5rem))] pb-[calc(var(--dock-h,0px)+1.25rem)] text-(--inv-fg) [--env-reserve:16rem] short:pt-[max(1rem,env(safe-area-inset-top))] short:pb-[calc(var(--dock-h,0px)+0.75rem)] short:[--env-reserve:9.5rem]"
      style={themeToCssVars(theme)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05, filter: "blur(8px)" }}
      transition={{ duration: 0.6, ease: EASE_OUT }}
    >
      {/* Backdrop */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-(--inv-bg)" />
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background: `radial-gradient(60% 50% at 50% 50%, ${withAlpha(theme.accentColor, 0.2)}, transparent 70%), linear-gradient(180deg, ${theme.bgPrimary}, ${theme.bgSecondary})`,
        }}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-[0.14] [mask-image:radial-gradient(70%_60%_at_50%_50%,black,transparent)]"
        style={motifStyle(theme.motif, theme.accentColor)}
      />

      {/* Heading */}
      <div data-heading className="relative mb-8 text-center sm:mb-10 short:mb-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-(--inv-accent)">Танд урилга ирлээ</p>
        <p className={`${headingFont} mt-3 text-2xl leading-tight text-balance sm:text-3xl short:mt-1 short:text-xl`}>{sampleData.eyebrow}</p>
      </div>

      {/* Envelope */}
      {/* Mouse/touch shortcut – the labelled button below is the accessible control. */}
      <div
        onClick={open}
        className={`group @container relative aspect-[10/7] shrink-0 rounded-md ${isOpening ? "" : "cursor-pointer"}`}
        style={{
          width: "min(86vw, 440px, calc((100dvh - var(--dock-h, 0px) - var(--env-reserve)) * 1.43))",
          minWidth: "min(200px, 86vw)",
        }}
      >
        <motion.div
          className="absolute inset-0"
          whileHover={isOpening ? undefined : { y: -4 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          {/* Back */}
          <div
            aria-hidden
            className="absolute inset-0 rounded-md shadow-[0_30px_60px_-20px_rgb(0_0_0/0.45)]"
            style={{ background: palette.back }}
          />

          {/* Card */}
          <div data-card className="absolute inset-x-[5%] top-[5%] bottom-[5%] z-10">
            <div
              className="flex h-full flex-col items-center justify-start gap-[0.5em] rounded-[6px] border px-[8%] pt-[9%] text-center shadow-md"
              style={{
                background: `linear-gradient(180deg, ${theme.bgPrimary}, ${theme.bgSecondary})`,
                borderColor: withAlpha(theme.accentColor, 0.35),
              }}
            >
              <span className="text-[clamp(7px,2.45cqw,11px)] font-semibold uppercase tracking-[0.25em] text-(--inv-accent)">
                {sampleData.eyebrow}
              </span>
              <span className={`${headingFont} text-[clamp(13px,5.8cqw,28px)] leading-tight text-balance`}>
                {cardHeadline(template)}
              </span>
              <span className="h-px w-10 bg-(--inv-accent)/60" />
              <span className="text-[clamp(8px,2.8cqw,12px)] tracking-wide text-(--inv-fg-2)">
                {formatDotDate(date)} · {date.time}
              </span>
            </div>
          </div>

          {/* Front pocket */}
          <div
            aria-hidden
            className="absolute inset-0 z-20 rounded-b-md"
            style={{
              clipPath: `polygon(0 0, 50% ${POCKET_TIP}%, 100% 0, 100% 100%, 0 100%)`,
              background: `linear-gradient(0deg, ${palette.pocketShade}, ${palette.pocket})`,
            }}
          >
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 70" preserveAspectRatio="none">
              <path
                d={`M0 70 L50 ${(POCKET_TIP / 100) * 70 + 6} L100 70`}
                fill="none"
                stroke={palette.fold}
                strokeWidth="0.6"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span
              className="absolute inset-x-0 bottom-[11%] text-center text-[clamp(8px,2.8cqw,12px)] tracking-[0.18em]"
              style={{ color: palette.ink }}
            >
              Эрхэм хүндэт зочин танаа
            </span>
          </div>

          {/* Soft shadow the closed flap casts on the pocket */}
          <div
            data-flap-shadow
            aria-hidden
            className="absolute inset-x-0 top-0 z-[25] h-full blur-[6px]"
            style={{
              clipPath: `polygon(0 0, 100% 0, 50% ${FLAP_TIP + 4}%)`,
              background: "rgb(0 0 0 / 0.18)",
            }}
          />

          {/* Top flap – front & inner liner faces */}
          <motion.div
            data-flap
            aria-hidden
            className="absolute inset-x-0 top-0 z-30 h-full"
            style={{ transformOrigin: "top center", transformStyle: "preserve-3d", transformPerspective: 1100 }}
          >
            <div
              className="absolute inset-0 rounded-t-md [backface-visibility:hidden]"
              style={{
                clipPath: `polygon(0 0, 100% 0, 50% ${FLAP_TIP}%)`,
                background: `linear-gradient(180deg, ${palette.flap}, ${palette.pocketShade})`,
              }}
            />
            <div
              className="absolute inset-0 [backface-visibility:hidden]"
              style={{
                transform: "rotateX(180deg)",
                clipPath: `polygon(0 100%, 100% 100%, 50% ${100 - FLAP_TIP}%)`,
                background: palette.liner,
              }}
            >
              <div className="absolute inset-0 opacity-40" style={motifStyle(theme.motif, theme.bgPrimary)} />
            </div>
          </motion.div>

          {/* Wax seal */}
          <div className="absolute left-1/2 z-40 -translate-x-1/2 -translate-y-1/2" style={{ top: `${FLAP_TIP - 2}%` }}>
            <span
              data-pulse
              aria-hidden
              className="absolute inset-0 animate-ping rounded-full opacity-30 [animation-duration:2.2s]"
              style={{ background: palette.seal }}
            />
            <div
              data-seal
              className="relative grid aspect-square w-[clamp(40px,17.5cqw,84px)] place-items-center shadow-[0_6px_14px_rgb(0_0_0/0.35)] transition-transform group-hover:scale-105"
              style={{
                borderRadius: "48% 52% 50% 50% / 52% 48% 52% 48%",
                background: `radial-gradient(circle at 32% 28%, ${palette.sealHighlight}, ${palette.seal} 45%, ${palette.sealShadow} 100%)`,
              }}
            >
              <div
                className="grid h-[74%] w-[74%] place-items-center rounded-full border"
                style={{ borderColor: withAlpha(palette.sealShadow, 0.55) }}
              >
                <span
                  className="font-serif text-[clamp(11px,4.2cqw,20px)] font-semibold leading-none"
                  style={{ color: palette.sealInk, textShadow: `0 1px 0 ${withAlpha(palette.sealHighlight, 0.6)}` }}
                >
                  {sampleData.monogram}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Call to action */}
      <div data-hint className="relative mt-8 flex flex-col items-center gap-2 sm:mt-10 short:mt-3">
        <button
          type="button"
          onClick={open}
          disabled={isOpening}
          className="inline-flex items-center gap-2 rounded-full bg-(--inv-accent) px-6 py-3 text-sm font-semibold text-(--inv-on-accent) shadow-lg shadow-black/15 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-(--inv-accent)/40 active:scale-[0.98]"
        >
          <MailOpen className="size-4" aria-hidden />
          Урилга нээх
        </button>
        <p className="text-xs text-(--inv-fg-2) short:hidden">Лацан тамга эсвэл товчин дээр дарна уу</p>
      </div>
    </motion.section>
  );
}
