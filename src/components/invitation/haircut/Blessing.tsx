import { Scissors } from "lucide-react";
import type { HaircutLayout } from "@/types/invitation";
import { Knot } from "./Knot";

const PARTY_INKS = ["#C9561E", "#1F7A66", "#B8446B", "#3A5FA8"];

/** The ерөөл, set as verse: the heart of a first-haircut invitation. */
export function Blessing({ layout, text }: { layout: HaircutLayout; text: string }) {
  const lines = text.split("\n");

  if (layout === "heritage") {
    return (
      <figure className="mx-auto mt-14 max-w-lg border-y-2 border-(--inv-accent) py-1.5">
        <div className="border-y border-(--inv-accent)/60 px-3 py-10">
          <Knot className="mx-auto size-12 text-(--inv-accent)" />
          <figcaption className="font-serif mt-4 text-3xl tracking-[0.2em] text-(--inv-accent) uppercase">Ерөөл</figcaption>
          <blockquote className="font-serif mt-6 space-y-3 text-[1.65rem] leading-snug text-balance sm:text-3xl">
            {lines.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </blockquote>
          <Knot className="mx-auto mt-8 size-8 text-(--inv-accent)" />
        </div>
      </figure>
    );
  }

  if (layout === "party") {
    return (
      <figure className="relative mx-auto mt-16 max-w-lg rounded-[2.5rem] border-4 border-dashed border-[#BFE6DA] bg-(--inv-card) px-5 pt-12 pb-9">
        <figcaption className="font-display absolute -top-5 left-1/2 inline-flex -translate-x-1/2 -rotate-2 items-center gap-2 rounded-full bg-(--inv-accent) px-6 py-2.5 text-base font-bold whitespace-nowrap text-white">
          <Scissors aria-hidden className="size-4" />
          Ерөөл
        </figcaption>
        <blockquote className="space-y-3 text-2xl leading-snug font-extrabold text-balance">
          {lines.map((line, i) => (
            <p key={i} style={{ color: PARTY_INKS[i % PARTY_INKS.length] }}>
              {line}
            </p>
          ))}
        </blockquote>
      </figure>
    );
  }

  return (
    <figure className="mx-auto mt-14 max-w-lg">
      <figcaption className="text-[11px] font-semibold tracking-[0.4em] text-(--inv-accent) uppercase">Ерөөл</figcaption>
      <blockquote className="mt-5 text-2xl leading-snug font-bold text-balance sm:text-3xl">
        {lines.map((line, i) => (
          <p key={i} className="border-b border-(--inv-accent)/30 py-4">
            {line}
          </p>
        ))}
      </blockquote>
    </figure>
  );
}
