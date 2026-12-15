import { House } from "lucide-react";
import type { HousewarmingLayout } from "@/types/invitation";
import { Knot } from "../haircut/Knot";
import { KeyEmblem } from "./Art";

/** The ерөөл for the new home, set as verse. */
export function HousewarmingBlessing({ layout, text }: { layout: HousewarmingLayout; text: string }) {
  const lines = text.split("\n").filter((line) => line.trim());
  if (lines.length === 0) return null;

  if (layout === "keys") {
    return (
      <figure className="mx-auto mt-16 max-w-lg rounded-t-[50%_7rem] rounded-b-[2.5rem] border border-(--inv-accent)/40 px-5 pt-12 pb-10">
        <KeyEmblem className="mx-auto h-9 w-20 text-(--inv-accent)" />
        <figcaption className="mt-4 text-xs font-semibold tracking-[0.35em] text-(--inv-accent) uppercase">Ерөөл</figcaption>
        <blockquote className="font-serif mt-6 space-y-3 text-[1.35rem] leading-snug text-balance italic sm:text-2xl">
          {lines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </blockquote>
      </figure>
    );
  }

  if (layout === "window") {
    return (
      <figure className="relative mx-auto mt-16 max-w-lg rounded-[2.5rem] bg-(--inv-card) px-5 pt-12 pb-10 shadow-md ring-1 ring-(--inv-line)">
        <figcaption className="font-display absolute -top-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-(--inv-accent) px-6 py-2.5 text-base font-bold whitespace-nowrap text-(--inv-on-accent)">
          <House aria-hidden className="size-4" />
          Ерөөл
        </figcaption>
        <blockquote className="font-display space-y-3 text-xl leading-normal font-bold text-balance">
          {lines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </blockquote>
      </figure>
    );
  }

  return (
    <figure className="mx-auto mt-16 max-w-lg rounded-[3rem] bg-[radial-gradient(70%_60%_at_50%_0%,rgb(240_162_59/0.18),transparent)] px-4 pt-10 pb-6">
      <Knot className="mx-auto size-11 text-(--inv-accent)" />
      <figcaption className="font-serif mt-3 text-2xl font-semibold tracking-[0.2em] text-(--inv-accent) uppercase">Ерөөл</figcaption>
      <blockquote className="font-serif mt-6 space-y-3 text-[1.35rem] leading-relaxed text-balance italic sm:text-2xl">
        {lines.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </blockquote>
      <Knot className="mx-auto mt-8 size-7 text-(--inv-accent)" />
    </figure>
  );
}
