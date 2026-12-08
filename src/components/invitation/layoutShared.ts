/** Pieces shared by every template layout's countdown and schedule. */

export interface Duration {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export const COUNTDOWN_UNITS = [
  { key: "days", label: "Өдөр" },
  { key: "hours", label: "Цаг" },
  { key: "minutes", label: "Минут" },
  { key: "seconds", label: "Секунд" },
] as const;

/** "––" until the clock is read after mount. */
export const showUnit = (value: number | undefined) => (value === undefined ? "––" : String(value).padStart(2, "0"));

/** Entrance of one schedule row. Key rows by position, so editing a title never re-animates it. */
export const rowReveal = (index: number) => ({
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.6 },
  transition: { duration: 0.5, delay: index * 0.06 },
});
