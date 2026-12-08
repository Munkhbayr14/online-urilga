import { ORNAMENTS } from "@/lib/ornaments";

/** A single өлзий knot in the current text colour. */
export function Knot({ className = "size-7" }: { className?: string }) {
  const { d, extent } = ORNAMENTS.ulzii;
  return (
    <svg aria-hidden viewBox={`${-extent[0]} ${-extent[1]} ${2 * extent[0]} ${2 * extent[1]}`} className={className}>
      <path d={d} fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinejoin="round" />
    </svg>
  );
}
