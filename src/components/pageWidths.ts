/**
 * Page container width presets (Page Patterns-01).
 *
 * Kept in its own module so `PageShell.tsx` only exports components
 * (`react-refresh/only-export-components`).
 *
 * Values are taken from the container widths already in use across pages:
 * 800 (compact forms), 900 (standard forms), 1000 (detail), 1400 (lists).
 * `"full"` means no max-width (the page fills the app shell's content area).
 */
export type PageShellWidth = "narrow" | "form" | "detail" | "list" | "full";

export const pageWidths = {
  narrow: 800,
  form: 900,
  detail: 1000,
  list: 1400,
  full: null,
} as const satisfies Record<PageShellWidth, number | null>;
