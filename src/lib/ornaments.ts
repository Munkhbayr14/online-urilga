/**
 * Mongolian ornaments (хээ) as line art: SVG path data centred on 0,0, meant
 * to be stroked (no fill). Wedding and haircut templates use them as the faint
 * repeating background of the hero, envelope and cards, and for the small
 * divider under section headings.
 */

/** Хаан хатан хээ (round and square, for weddings) and өлзий хээ (for the haircut). */
export type OrnamentKey = "khaanKhatan" | "khaanKhatanSquare" | "ulzii";

const n = (v: number) => String(Math.round(v * 100) / 100);

function circle(cx: number, cy: number, r: number) {
  return `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`;
}

function diamond(cx: number, cy: number, h: number) {
  return `M${n(cx - h)} ${n(cy)}L${n(cx)} ${n(cy - h)}L${n(cx + h)} ${n(cy)}L${n(cx)} ${n(cy + h)}Z`;
}

/** Хаан хатан хээ: two linked rings (the couple) strung with seven small beads. */
function khaanKhatan(): string {
  const R = 8; // ring radius
  const dx = 5; // ring centres at ±dx: they overlap in a lens
  const b = 1.7; // bead radius
  const reach = R + b; // beads sit just outside the ring
  const a = (125 * Math.PI) / 180;
  const bx = dx - reach * Math.cos(a);
  const by = reach * Math.sin(a);
  return [
    circle(-dx, 0, R),
    circle(dx, 0, R),
    circle(0, 0, b),
    circle(-dx - reach, 0, b),
    circle(dx + reach, 0, b),
    circle(-bx, -by, b),
    circle(bx, -by, b),
    circle(-bx, by, b),
    circle(bx, by, b),
  ].join("");
}

/** Хаан хатан хээ, square: two linked diamonds with small diamonds at their points. */
function khaanKhatanSquare(): string {
  const H = 8; // big diamond half-diagonal
  const dx = 5;
  const s = 2.2; // small diamond half-diagonal
  return [
    diamond(-dx, 0, H),
    diamond(dx, 0, H),
    diamond(0, 0, 1.5), // inside the overlap
    diamond(-dx - H - s, 0, s),
    diamond(dx + H + s, 0, s),
    diamond(-dx, -H - s, s),
    diamond(dx, -H - s, s),
    diamond(-dx, H + s, s),
    diamond(dx, H + s, s),
  ].join("");
}

/**
 * Өлзий (endless knot): a 3×3 woven lattice with a loop at each corner,
 * stood on its point. Drawn upright on a unit grid, then turned 45°.
 */
function ulzii(unit = 3.6): string {
  const turn = ([x, y]: [number, number]) => {
    const k = unit / Math.SQRT2;
    return `${n((x - y) * k)} ${n((x + y) * k)}`;
  };
  const line = (points: [number, number][]) => `M${points.map(turn).join("L")}`;
  const L = 2.6; // how far the corner loops reach
  return [
    // body
    line([[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]]) + "Z",
    // weave: the inner bands run on into the corner loops
    line([[-0.5, -L], [-0.5, L]]),
    line([[0.5, -L], [0.5, L]]),
    line([[-L, -0.5], [L, -0.5]]),
    line([[-L, 0.5], [L, 0.5]]),
    // the loops' outer edges
    line([[-0.5, -L], [-L, -L], [-L, -0.5]]),
    line([[0.5, -L], [L, -L], [L, -0.5]]),
    line([[L, 0.5], [L, L], [0.5, L]]),
    line([[-L, 0.5], [-L, L], [-0.5, L]]),
  ].join("");
}

interface Ornament {
  d: string;
  /** Half width and half height of the drawing (stroke included). */
  extent: [number, number];
  /** Repeat cell: the ornament sits on its corners and in its centre. */
  tile: [number, number];
}

export const ORNAMENTS: Record<OrnamentKey, Ornament> = {
  khaanKhatan: { d: khaanKhatan(), extent: [17, 11], tile: [68, 50] },
  khaanKhatanSquare: { d: khaanKhatanSquare(), extent: [18, 13], tile: [72, 54] },
  ulzii: { d: ulzii(), extent: [14, 14], tile: [58, 58] },
};

/** A seamless tile: one ornament in the middle, quarters of four at the corners. */
export function ornamentTile(key: OrnamentKey, color: string, strokeWidth = 1.1) {
  const { d, tile } = ORNAMENTS[key];
  const [w, h] = tile;
  const spots: [number, number][] = [
    [0, 0],
    [w, 0],
    [0, h],
    [w, h],
    [w / 2, h / 2],
  ];
  const paths = spots.map(([x, y]) => `<path transform='translate(${x} ${y})' d='${d}'/>`).join("");
  return {
    size: `${w}px ${h}px`,
    svg: `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><g fill='none' stroke='${color}' stroke-width='${strokeWidth}' stroke-linejoin='round'>${paths}</g></svg>`,
  };
}
