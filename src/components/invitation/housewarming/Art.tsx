/** Small drawings for the housewarming designs, in the current text colour unless noted. */

/** An old door key with a heart in its bow. */
export function KeyEmblem({ className = "h-12 w-28" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 120 48" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="21" cy="24" r="15" />
      <path d="M21 31c-5-3.2-8-6.2-8-9.4 0-2.4 1.8-4 3.9-4 1.8 0 3.2 1 4.1 2.6.9-1.6 2.3-2.6 4.1-2.6 2.1 0 3.9 1.6 3.9 4 0 3.2-3 6.2-8 9.4Z" fill="currentColor" stroke="none" />
      <path d="M36 24h76" />
      <path d="M94 24v10M102 24v7M110 24v12" />
      <circle cx="44" cy="24" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Lit windows that make the pattern of the apartment block (one carries a heart). */
const LIT = new Set(["0-1", "1-3", "2-0", "2-2", "3-1", "4-3", "4-0"]);
const HEART = "2-1";

/** A city apartment block at dusk, our home's window glowing. */
export function ApartmentBlock({ className = "" }: { className?: string }) {
  const windows = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 4; col++) {
      const key = `${row}-${col}`;
      const x = 66 + col * 18;
      const y = 34 + row * 20;
      const lit = LIT.has(key) || key === HEART;
      windows.push(
        <g key={key}>
          <rect x={x} y={y} width="12" height="14" rx="2" fill={lit ? "#F6C066" : "var(--inv-bg)"} stroke="var(--inv-fg)" strokeWidth="1.2" />
          {key === HEART && (
            <path
              d={`M${x + 6} ${y + 10.5}c-2.4-1.5-3.8-2.9-3.8-4.4 0-1.1.8-1.9 1.8-1.9.9 0 1.5.5 2 1.2.5-.7 1.1-1.2 2-1.2 1 0 1.8.8 1.8 1.9 0 1.5-1.4 2.9-3.8 4.4Z`}
              fill="var(--inv-accent)"
            />
          )}
        </g>,
      );
    }
  }
  return (
    <svg aria-hidden viewBox="0 0 200 160" className={className}>
      {/* glow behind the block */}
      <ellipse cx="100" cy="86" rx="92" ry="70" fill="var(--inv-accent)" opacity=".1" />
      {/* side wing */}
      <rect x="20" y="70" width="38" height="80" rx="4" fill="var(--inv-bg-2)" stroke="var(--inv-fg)" strokeWidth="1.4" />
      {[0, 1, 2].map((row) =>
        [0, 1].map((col) => (
          <rect
            key={`w${row}${col}`}
            x={27 + col * 14}
            y={80 + row * 20}
            width="9"
            height="12"
            rx="1.5"
            fill={row === 1 && col === 0 ? "#F6C066" : "var(--inv-bg)"}
            stroke="var(--inv-fg)"
            strokeWidth="1"
          />
        )),
      )}
      {/* main block */}
      <rect x="56" y="22" width="92" height="128" rx="5" fill="var(--inv-bg-2)" stroke="var(--inv-fg)" strokeWidth="1.6" />
      <path d="M52 22h100" stroke="var(--inv-fg)" strokeWidth="1.6" strokeLinecap="round" />
      {windows}
      <rect x="91" y="132" width="22" height="18" rx="2" fill="var(--inv-accent)" />
      <path d="M102 132v18" stroke="var(--inv-bg)" strokeWidth="1" />
      {/* tree */}
      <path d="M170 150v-16" stroke="var(--inv-fg)" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="170" cy="124" r="15" fill="#8FB8A0" />
      <circle cx="162" cy="130" r="9" fill="#A9CBB4" />
      <path d="M8 150h184" stroke="var(--inv-fg)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** A hearth flame, warm gradient. */
export function Flame({ className = "size-16" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 80" className={className}>
      <defs>
        <linearGradient id="hw-flame-outer" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#E2551F" />
          <stop offset=".6" stopColor="#F29A2E" />
          <stop offset="1" stopColor="#FFD27A" />
        </linearGradient>
        <linearGradient id="hw-flame-inner" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFC44D" />
          <stop offset="1" stopColor="#FFF1C2" />
        </linearGradient>
      </defs>
      <path d="M32 2C36 18 54 26 54 48c0 16-10 28-22 28S10 64 10 48c0-10 5-16 9-20 0 8 3 12 7 12C22 26 26 14 32 2Z" fill="url(#hw-flame-outer)" />
      <path d="M32 34c3 8 12 12 12 24 0 8-5 14-12 14s-12-6-12-14c0-6 3-9 5-11 0 4 2 6 4 6-1-7 1-13 3-19Z" fill="url(#hw-flame-inner)" />
    </svg>
  );
}
