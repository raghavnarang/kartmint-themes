/**
 * Shared icon catalog. Each value is SVG inner HTML for a 24×24 viewBox.
 * Render with: <svg viewBox="0 0 24 24" ...><Fragment set:html={ICON_MAP[key]} /></svg>
 */

export const ICON_MAP: Record<string, string> = {
  truck: `<path d="M5 17h14v-3a3 3 0 0 0-3-3h-3V7H5v10z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="18.5" r="1.5" fill="currentColor"/><circle cx="17" cy="18.5" r="1.5" fill="currentColor"/>`,
  shield: `<path d="M12 3l8 3v6c0 4.97-3.58 9-8 9s-8-4.03-8-9V6l8-3z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  leaf: `<path d="M5 19c4-12 14-14 14-14S20 17 8 19c-2 .3-3 0-3 0z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`,
  star: `<path d="M12 3l2.5 5.7 6.2.6-4.7 4.2 1.4 6L12 16.7 6.6 19.5 8 13.5 3.3 9.3l6.2-.6L12 3z" fill="currentColor"/>`,
  spark: `<path d="M12 3v6m0 6v6M3 12h6m6 0h6M6 6l3 3m6 6l3 3M6 18l3-3m6-6l3-3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  package: `<path d="M21 8l-9-5-9 5 9 5 9-5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M3 8v9l9 5 9-5V8M12 13v9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`,
  heart: `<path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>`,
  clock: `<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>`,
  pin: `<path d="M12 21s7-7.5 7-12a7 7 0 0 0-14 0c0 4.5 7 12 7 12z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="9" r="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/>`,
};

export const ICON_OPTIONS: { value: string; label: string }[] = [
  { value: "truck", label: "Truck (Shipping)" },
  { value: "shield", label: "Shield (Quality)" },
  { value: "leaf", label: "Leaf (Natural)" },
  { value: "star", label: "Star (Premium)" },
  { value: "spark", label: "Spark (New)" },
  { value: "package", label: "Package" },
  { value: "heart", label: "Heart" },
  { value: "clock", label: "Clock (Fresh)" },
  { value: "pin", label: "Pin (Origin)" },
];
