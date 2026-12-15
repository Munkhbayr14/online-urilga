import type { CSSProperties } from "react";
import type {
  BirthdayLayout,
  HaircutLayout,
  HousewarmingLayout,
  FontFamilyKey,
  InvitationLayout,
  InvitationTemplate,
  MotifKey,
  NewYearLayout,
  TemplateTheme,
  TypefaceKey,
  WeddingLayout,
} from "@/types/invitation";
import { darken, isDark, lighten, mix, readableOn } from "./color";
import { ornamentTile } from "./ornaments";

/** Tailwind classes for each template font family (wired up in globals.css). */
export const fontClass: Record<FontFamilyKey, string> = {
  serif: "font-serif",
  sans: "font-sans",
  display: "font-display",
};

/** Typefaces loaded in app/layout.tsx (CSS variable + name for the preview drawer). */
export const TYPEFACES: Record<TypefaceKey, { cssVar: string; name: string }> = {
  playfair: { cssVar: "var(--font-playfair)", name: "Playfair" },
  montserrat: { cssVar: "var(--font-montserrat)", name: "Montserrat" },
  comfortaa: { cssVar: "var(--font-comfortaa)", name: "Comfortaa" },
  nunito: { cssVar: "var(--font-nunito)", name: "Nunito" },
  lora: { cssVar: "var(--font-lora)", name: "Lora" },
  onest: { cssVar: "var(--font-onest)", name: "Onest" },
};

/** CSS variables that point `font-serif` / `font-sans` / `font-display` at the template's own typefaces. */
export function themeFontVars(theme: TemplateTheme): CSSProperties {
  const vars: Record<string, string> = {};
  for (const [family, key] of Object.entries(theme.typefaces ?? {})) {
    if (key) vars[`--inv-font-${family}`] = TYPEFACES[key].cssVar;
  }
  return vars as CSSProperties;
}

export const isWeddingLayout = (layout: InvitationLayout): layout is WeddingLayout =>
  layout === "classic" || layout === "starlit" || layout === "hadag";

export const isBirthdayLayout = (layout: InvitationLayout): layout is BirthdayLayout =>
  layout === "candle" || layout === "neon" || layout === "jubilee";

export const isHaircutLayout = (layout: InvitationLayout): layout is HaircutLayout =>
  layout === "heritage" || layout === "party" || layout === "steppe";

export const isHousewarmingLayout = (layout: InvitationLayout): layout is HousewarmingLayout =>
  layout === "keys" || layout === "window" || layout === "hearth";

export const isNewYearLayout = (layout: InvitationLayout): layout is NewYearLayout =>
  layout === "midnight" || layout === "ticket" || layout === "editorial";

/**
 * Exposes a template theme as CSS custom properties so every section can use
 * Tailwind arbitrary values such as `bg-(--inv-bg)` or `text-(--inv-accent)`.
 */
export function themeToCssVars(theme: TemplateTheme): CSSProperties {
  const dark = isDark(theme.bgPrimary);
  return {
    "--inv-bg": theme.bgPrimary,
    "--inv-bg-2": theme.bgSecondary,
    "--inv-fg": theme.textPrimary,
    "--inv-fg-2": theme.textSecondary,
    "--inv-accent": theme.accentColor,
    "--inv-on-accent": readableOn(theme.accentColor),
    "--inv-card": dark ? lighten(theme.bgSecondary, 0.04) : lighten(theme.bgPrimary, 0.55),
    "--inv-line": mix(theme.bgPrimary, theme.textPrimary, 0.16),
    "--inv-envelope": theme.envelopeColor,
    "--inv-seal": theme.waxSealColor,
    colorScheme: dark ? "dark" : "light",
    ...themeFontVars(theme),
  } as CSSProperties;
}

/** Palette for the envelope, derived from the two envelope colours. */
export function envelopePalette(theme: TemplateTheme) {
  const base = theme.envelopeColor;
  const dark = isDark(base);
  return {
    back: darken(base, dark ? 0.25 : 0.12),
    pocket: base,
    pocketShade: darken(base, dark ? 0.18 : 0.07),
    flap: dark ? lighten(base, 0.06) : darken(base, 0.03),
    liner: mix(base, theme.accentColor, 0.35),
    fold: dark ? "rgb(255 255 255 / 0.08)" : "rgb(0 0 0 / 0.08)",
    ink: dark ? lighten(base, 0.7) : darken(base, 0.6),
    seal: theme.waxSealColor,
    sealHighlight: lighten(theme.waxSealColor, 0.25),
    sealShadow: darken(theme.waxSealColor, 0.35),
    sealInk: darken(theme.waxSealColor, 0.45),
  };
}

/* -------------------------------------------------------------------------- */
/*  Motifs: tiny tiling SVGs, coloured per template                           */
/* -------------------------------------------------------------------------- */

function sparkle(x: number, y: number, s: number) {
  return `M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`;
}

function motifSvg(motif: MotifKey, c: string): { svg: string; size: string } | null {
  switch (motif) {
    case "none":
      return null;
    case "dots":
      return {
        size: "22px 22px",
        svg: `<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22'><circle cx='3' cy='3' r='1.3' fill='${c}'/></svg>`,
      };
    case "stars":
      return {
        size: "140px 140px",
        svg: `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><g fill='${c}'><path d='${sparkle(24, 30, 6)}'/><path d='${sparkle(98, 18, 3)}'/><path d='${sparkle(70, 82, 8)}'/><path d='${sparkle(124, 112, 4)}'/><path d='${sparkle(20, 118, 3)}'/></g><g fill='${c}' opacity='.6'><circle cx='52' cy='50' r='1.2'/><circle cx='112' cy='60' r='1'/><circle cx='40' cy='96' r='1'/></g></svg>`,
      };
    case "confetti":
      return {
        size: "120px 120px",
        svg: `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><g fill='${c}'><rect x='14' y='18' width='10' height='4' rx='2' transform='rotate(35 19 20)'/><rect x='80' y='12' width='10' height='4' rx='2' transform='rotate(-25 85 14)'/><rect x='52' y='70' width='10' height='4' rx='2' transform='rotate(60 57 72)'/><rect x='96' y='92' width='10' height='4' rx='2' transform='rotate(15 101 94)'/><circle cx='40' cy='44' r='2.5'/><circle cx='104' cy='50' r='2'/><circle cx='20' cy='96' r='2.5'/><circle cx='70' cy='108' r='1.8'/></g></svg>`,
      };
    default:
      // Mongolian ornaments
      return ornamentTile(motif, c);
  }
}

/** CSS background for a motif layer. Apply opacity on the element itself. */
export function motifStyle(motif: MotifKey, color: string): CSSProperties {
  const result = motifSvg(motif, color);
  if (!result) return {};
  return {
    backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(result.svg)}")`,
    backgroundSize: result.size,
  };
}

/** Short, human title for the template's event – used in the envelope & calendar link. */
export function eventTitle(template: InvitationTemplate): string {
  switch (template.categoryId) {
    case "wedding":
      return `${template.sampleData.bride} & ${template.sampleData.groom} — Хурим`;
    case "new-year":
      return `${template.sampleData.galaTitle} ${template.sampleData.year}`;
    case "birthday":
      return `${template.sampleData.celebrant} — ${template.sampleData.celebrationTitle}`;
    case "haircut":
      return `${template.sampleData.childName} — Үсний найр`;
    case "housewarming":
      return `${template.sampleData.family} — Байрны найр`;
  }
}
