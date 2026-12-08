"use client";

import { withAlpha } from "@/lib/color";
import type { envelopePalette } from "@/lib/theme";

/** An irregular puddle of wax, so the seal never reads as a perfect disc. */
const WAX_EDGE =
  "M50 2C61 1 66 8 75 10C86 13 90 21 91 30C93 39 100 45 98 55C96 64 98 72 90 79C83 85 81 94 70 94C61 95 56 100 46 98C36 96 28 98 21 90C15 83 5 80 5 69C5 60 0 54 2 45C4 36 3 27 11 21C18 16 20 7 30 7C38 7 41 3 50 2Z";

const MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='${WAX_EDGE}'/></svg>`,
)}") center / 100% 100% no-repeat`;

/**
 * A pressed wax seal: metallic body, raised rim, sunken face and an embossed
 * monogram, lit from the upper left.
 */
export function WaxSeal({ palette, monogram }: { palette: ReturnType<typeof envelopePalette>; monogram: string }) {
  const { seal, sealHighlight, sealShadow, sealInk } = palette;
  return (
    <div className="relative size-full drop-shadow-[0_10px_10px_rgb(0_0_0/0.38)]">
      {/* Wax body */}
      <div
        className="absolute inset-0"
        style={{
          mask: MASK,
          WebkitMask: MASK,
          background: `radial-gradient(circle at 30% 24%, ${sealHighlight} 0%, ${seal} 34%, ${sealShadow} 96%)`,
        }}
      >
        {/* Metallic sheen sweeping round the rim */}
        <span
          className="absolute inset-0 opacity-60 mix-blend-soft-light"
          style={{
            background: "conic-gradient(from 210deg, #fff, #000 22%, #fff 45%, #000 68%, #fff 82%, #000 92%, #fff)",
          }}
        />
      </div>
      {/* The die's impression: a sunken face inside a raised ring */}
      <div
        className="absolute inset-[13%] grid place-items-center rounded-full"
        style={{
          background: `radial-gradient(circle at 68% 74%, ${sealHighlight} -10%, ${seal} 42%, ${sealShadow} 120%)`,
          boxShadow: `inset 0 3px 6px ${withAlpha(sealShadow, 0.85)}, inset 0 -2px 3px ${withAlpha(sealHighlight, 0.9)}, 0 -1px 1px ${withAlpha(sealShadow, 0.7)}, 0 2px 2px ${withAlpha(sealHighlight, 0.7)}`,
        }}
      >
        <span
          aria-hidden
          className="absolute inset-[9%] rounded-full border border-dotted"
          style={{ borderColor: withAlpha(sealHighlight, 0.55) }}
        />
        <span
          className="font-serif text-[clamp(13px,5.2cqw,25px)] leading-none font-semibold lining-nums"
          style={{ color: sealInk, textShadow: `0 1px 0 ${withAlpha(sealHighlight, 0.85)}, 0 -1px 1px ${withAlpha("#000000", 0.35)}` }}
        >
          {monogram}
        </span>
      </div>
      {/* Specular glint */}
      <span className="absolute top-[11%] left-[20%] h-[12%] w-[26%] -rotate-[32deg] rounded-full bg-white/45 blur-[3px]" />
    </div>
  );
}
