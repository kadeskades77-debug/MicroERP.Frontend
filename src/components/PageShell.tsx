import { Box } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";

import { spacingScale } from "../app/theme/tokens";
import { pageWidths } from "./pageWidths";
import type { PageShellWidth } from "./pageWidths";

/**
 * Canonical page container (Page Patterns-01).
 *
 * Owns the page-level container concerns that were previously re-declared by
 * every page as `<Box sx={{ maxWidth: N }}>`:
 *
 *   - max-width presets (normalized from the values already in use, see
 *     `pageWidths.ts`)
 *   - optional, token-based responsive page padding
 *   - a single place for the page wrapper's box model
 *
 * The shell is deliberately a plain block container: it does not centre the
 * page, so existing start-aligned (LTR) / end-aligned (RTL) behaviour and the
 * spacing supplied by `AppLayout`'s `<main>` padding are preserved exactly.
 * `PageHeader` stays a child of the shell and keeps its own token spacing
 * (`mb` = 24px = `spacingScale.xl`) between the header and page content.
 */

/**
 * `"none"` – the app shell (`AppLayout`) already supplies responsive page
 * padding; this is the default and keeps migrated pages pixel-identical.
 *
 * `"page"` – the page owns its own padding (for pages that previously
 * hand-rolled values such as `py: 4, px: 1`). Rendered from `spacingScale`
 * at responsive breakpoints.
 */
export type PageShellPadding = "none" | "page";

const pagePaddingSx: SxProps<Theme> = {
  pt: {
    xs: `${spacingScale.lg}px`,
    sm: `${spacingScale.xl}px`,
    md: `${spacingScale.xxl}px`,
  },
  pb: {
    xs: `${spacingScale.lg}px`,
    sm: `${spacingScale.xl}px`,
    md: `${spacingScale.xxl}px`,
  },
  px: {
    xs: `${spacingScale.xs}px`,
    md: `${spacingScale.sm}px`,
  },
};

interface PageShellProps {
  /** Width preset. Defaults to `"list"` (1400px), the most common page width. */
  width?: PageShellWidth;
  /** Explicit max-width override; wins over `width`. */
  maxWidth?: number;
  /** Page padding mode. Defaults to `"none"` (padding comes from `AppLayout`). */
  padding?: PageShellPadding;
  sx?: SxProps<Theme>;
  children: React.ReactNode;
}

export function PageShell({
  width = "list",
  maxWidth,
  padding = "none",
  sx,
  children,
}: PageShellProps) {
  const resolvedMaxWidth = maxWidth ?? pageWidths[width];

  const shellSx: SxProps<Theme> = [
    { width: "100%" },
    ...(resolvedMaxWidth !== null && resolvedMaxWidth !== undefined
      ? [{ maxWidth: resolvedMaxWidth }]
      : []),
    ...(padding === "page" ? [pagePaddingSx] : []),
    ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
  ];

  return <Box sx={shellSx}>{children}</Box>;
}
