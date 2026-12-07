/**
 * MicroERP design tokens (Foundation-01).
 *
 * Layered architecture:
 *
 *   Primitive Tokens
 *         ↓
 *   Semantic Tokens
 *         ↓
 *   Component Tokens
 *         ↓
 *   MUI Theme (src/app/theme/theme.ts)
 *
 * Later phases consume these named tokens instead of raw HEX / font-size
 * literals. Nothing in this file is rendered directly by the UI.
 */

/* ------------------------------------------------------------------ */
/* Primitive tokens                                                     */
/* ------------------------------------------------------------------ */

export const primitives = {
  white: "#FFFFFF",

  indigo: {
    50: "#EEF2FF",
    100: "#E0E7FF",
    600: "#4F46E5",
    700: "#4338CA",
    800: "#3730A3",
  },

  slate: {
    50: "#F8FAFC",
    100: "#F1F5F9",
    200: "#E2E8F0",
    300: "#CBD5E1",
    400: "#94A3B8",
    500: "#64748B",
    600: "#475569",
    700: "#334155",
    800: "#1E293B",
    900: "#0F172A",
    950: "#0B0F19",
  },

  green: {
    50: "#DCFCE7",
    600: "#16A34A",
    950: "#064E3B",
  },

  emerald: {
    500: "#10B981",
    600: "#059669",
  },

  amber: {
    50: "#FEF3C7",
    500: "#F59E0B",
    600: "#D97706",
    950: "#451A03",
  },

  red: {
    50: "#FEE2E2",
    600: "#DC2626",
    950: "#7F1D1D",
  },

  sky: {
    50: "#E0F2FE",
    500: "#0EA5E9",
    600: "#0284C7",
    950: "#0C4A6E",
  },

  violet: {
    500: "#8B5CF6",
  },

  pink: {
    500: "#EC4899",
  },

  lime: {
    600: "#65A30D",
  },

  stone: {
    500: "#78716C",
  },

  yellow: {
    700: "#A16207",
  },

  /* approved dark "Elevated" surface (no standard slate step) */
  darkElevated: "#273549",
} as const;

/* ------------------------------------------------------------------ */
/* Semantic tokens                                                      */
/* ------------------------------------------------------------------ */

export const semantic = {
  brand: {
    primary: primitives.indigo[600],
    hover: primitives.indigo[700],
    active: primitives.indigo[800],
    soft: primitives.indigo[50],
    softHover: primitives.indigo[100],
  },

  surface: {
    light: {
      canvas: primitives.slate[50],
      card: primitives.white,
      elevated: primitives.white,
      input: primitives.slate[100],
      sidebar: primitives.white,
      header: primitives.white,
      tableHeader: primitives.slate[50],
    },
    dark: {
      canvas: primitives.slate[950],
      card: primitives.slate[800],
      elevated: primitives.darkElevated,
      input: primitives.slate[900],
      sidebar: primitives.slate[900],
      header: primitives.slate[900],
      tableHeader: primitives.slate[950],
    },
  },

  text: {
    light: {
      primary: primitives.slate[900],
      secondary: primitives.slate[600],
      muted: primitives.slate[400],
      disabled: primitives.slate[300],
    },
    dark: {
      primary: primitives.white,
      secondary: primitives.slate[400],
      muted: primitives.slate[500],
      disabled: primitives.slate[600],
    },
  },

  border: {
    light: {
      subtle: primitives.slate[100],
      default: primitives.slate[200],
      strong: primitives.slate[300],
    },
    dark: {
      subtle: primitives.slate[800],
      default: primitives.slate[700],
      strong: primitives.slate[600],
    },
  },

  status: {
    success: primitives.green[600],
    warning: primitives.amber[600],
    error: primitives.red[600],
    info: primitives.sky[500],
  },

  statusSoft: {
    light: {
      success: primitives.green[50],
      warning: primitives.amber[50],
      error: primitives.red[50],
      info: primitives.sky[50],
    },
    dark: {
      success: primitives.green[950],
      warning: primitives.amber[950],
      error: primitives.red[950],
      info: primitives.sky[950],
    },
  },

  /**
   * Readable foreground for text/icons sitting on a `statusSoft` background.
   * Light mode pairs the deep tone (950) with the pale surface, dark mode
   * pairs the pale tone (50) with the deep surface — both clear WCAG AA.
   */
  statusOnSoft: {
    light: {
      success: primitives.green[950],
      warning: primitives.amber[950],
      error: primitives.red[950],
      info: primitives.sky[950],
    },
    dark: {
      success: primitives.green[50],
      warning: primitives.amber[50],
      error: primitives.red[50],
      info: primitives.sky[50],
    },
  },
} as const;

/* ------------------------------------------------------------------ */
/* Chart palette                                                        */
/* ------------------------------------------------------------------ */

export const chartTokens = {
  palette: [
    primitives.indigo[600],
    primitives.sky[500],
    primitives.emerald[500],
    primitives.amber[500],
    primitives.violet[500],
    primitives.pink[500],
    primitives.red[600],
    primitives.lime[600],
    primitives.stone[500],
    primitives.yellow[700],
  ],
  /* Light-mode chart palette — WCAG 2.2 SC 1.4.11 (3:1 graphical-object
   * contrast against the light card, background.paper = #FFFFFF).
   * `palette` is mode-invariant; on white its sky-500 (2.77:1), emerald-500
   * (2.54:1) and amber-500 (2.15:1) entries fall below the 3:1 minimum, so
   * Light Mode charts read this array instead: same order and hue identity,
   * only those three entries stepped to the next darker Tailwind shade of
   * the same hue (sky-600 4.10:1, emerald-600 3.77:1, amber-600 3.19:1 on
   * #FFFFFF — all three also ≥3:1 on slate-50 #F8FAFC). Every other entry
   * is byte-identical to `palette`; Dark Mode and non-chart consumers keep
   * reading `palette`, so nothing outside Light Mode charts changes. */
  paletteLight: [
    primitives.indigo[600],
    primitives.sky[600],
    primitives.emerald[600],
    primitives.amber[600],
    primitives.violet[500],
    primitives.pink[500],
    primitives.red[600],
    primitives.lime[600],
    primitives.stone[500],
    primitives.yellow[700],
  ],
  /* Light-mode chart-safe value for series that read
   * theme.palette.info.main: in Light Mode `info.main` = semantic.status.info
   * = sky-500 = 2.77:1 on #FFFFFF, below 3:1 as a graphical object. The
   * semantic token is text/UI-tuned and must not change; charts swap only
   * their Light Mode branch to this hue-identical step (Dark Mode keeps
   * reading theme.palette.info.main unchanged). */
  seriesLight: {
    info: primitives.sky[600],
  },
} as const;

/* ------------------------------------------------------------------ */
/* Typography tokens                                                    */
/* ------------------------------------------------------------------ */

/* Font files are loaded in index.html (Google Fonts stylesheet). */
const interStack = [
  "Inter",
  "-apple-system",
  "BlinkMacSystemFont",
  "Segoe UI",
  "Arial",
  "sans-serif",
];

export const fontFamilies = {
  latin: interStack.join(","),
  arabic: ["IBM Plex Sans Arabic", ...interStack].join(","),
} as const;

export function resolveFontFamily(direction: "ltr" | "rtl"): string {
  return direction === "rtl" ? fontFamilies.arabic : fontFamilies.latin;
}

/**
 * Body/base font size in px, held as a NUMBER.
 *
 * `typeScale.body.fontSize` and MUI's `theme.typography.fontSize` are two
 * representations of this one value:
 *
 *   - the type scale wants a CSS string ("14px")
 *   - MUI REQUIRES a number: `createTypography.js` computes
 *     `coef = fontSize / 14` and feeds it into `pxToRem`, so a string would
 *     make every variant MUI builds resolve to `NaNrem` and log
 *     "MUI: `fontSize` is required to be a number."
 *
 * Deriving both from this constant (DS-02 / finding F-35) keeps them locked
 * together without changing either rendered value.
 */
export const bodyFontSizePx = 14;

export const typeScale = {
  displayHero: { fontSize: "32px", fontWeight: 700 },
  pageTitle: { fontSize: "24px", fontWeight: 700 },
  section: { fontSize: "18px", fontWeight: 600 },
  cardTitle: { fontSize: "16px", fontWeight: 600 },
  kpi: { fontSize: "28px", fontWeight: 700 },
  bodyLarge: { fontSize: "16px", fontWeight: 400 },
  body: { fontSize: `${bodyFontSizePx}px`, fontWeight: 500 },
  label: { fontSize: "12px", fontWeight: 600 },
  caption: { fontSize: "12px", fontWeight: 400 },
  table: { fontSize: "13px", fontWeight: 400 },
  badge: { fontSize: "11px", fontWeight: 600 },
} as const;

/* ------------------------------------------------------------------ */
/* Spacing tokens (one base, shared with theme.spacing)                 */
/* ------------------------------------------------------------------ */

/**
 * Single source of truth for spacing.
 *
 * `theme.spacing` (theme.ts) is set to this value, and every `spacingScale`
 * step is a multiple of it, so the two can never drift into competing scales:
 *
 *   xs  = 0.5x = 4     lg  = 2x = 16
 *   sm  = 1x   = 8     xl  = 3x = 24
 *   md  = 1.5x = 12    xxl = 4x = 32
 *
 * Because MUI's `theme.spacing(n)` returns `n * spacingBase`, `spacingScale`
 * adds named steps only for the non-integer factors that `theme.spacing`
 * already supports (0.5, 1.5) and the frequently-used integer steps.
 * Rendered spacing is unchanged by DS-02.
 */
export const spacingBase = 8;

export const spacingScale = {
  xs: spacingBase * 0.5,
  sm: spacingBase,
  md: spacingBase * 1.5,
  lg: spacingBase * 2,
  xl: spacingBase * 3,
  xxl: spacingBase * 4,
} as const;

/* ------------------------------------------------------------------ */
/* Radius tokens                                                        */
/* ------------------------------------------------------------------ */

/**
 * MicroERP radius contract (DS-02).
 *
 * MUI resolves radius through TWO paths that render differently:
 *
 * 1. ABSOLUTE PIXELS. Emotion prints numeric values as `px`, so they render
 *    exactly as written. This is the path taken by
 *    `components.*.styleOverrides` in theme.ts, by `style={{ ... }}` props,
 *    and by string/template `sx` values such as
 *    `{ borderRadius: `${radius.card}px` }`.
 *
 * 2. MULTIPLIER UNITS. A NUMERIC value given to the `sx` prop (or to the
 *    `borderRadius` system prop) is multiplied by `theme.shape.borderRadius`
 *    (= {@link shapeRadius}) inside `@mui/system/borders`. Strings pass
 *    through untouched. With the current base of 8 the numeric `sx` scale
 *    renders as:
 *
 *      | written | renders | nearest semantic token |
 *      | ------- | ------- | ---------------------- |
 *      | 0.5     | 4px     | radius.xs              |
 *      | 1       | 8px     | radius.input / button  |
 *      | 1.5     | 12px    | radius.card            |
 *      | 2       | 16px    | radius.lg              |
 *      | 3       | 24px    | (not tokenised yet)    |
 *      | 4       | 32px    | (not tokenised yet)    |
 *
 * Prefer the absolute-pixel form for anything that must match a semantic
 * radius exactly. The multiplier form is kept only for legacy feature styles
 * that already depend on it; DS-02 does not rewrite those call sites.
 *
 * | token         | px  | consumers                                  |
 * | ------------- | --- | ------------------------------------------ |
 * | `card`        | 12  | Card/Section surfaces, dialogs             |
 * | `input`       | 8   | Text fields, menus, alerts                 |
 * | `button`      | 8   | Buttons, icon buttons                      |
 * | `navActive`   | 8   | Sidebar active navigation item             |
 * | `lg`          | 16  | Shared form-level error alerts             |
 * | `sm`          | 6   | Chips, tooltips                            |
 * | `xs`          | 4   | Thin progress tracks                       |
 * | `pill`        | 9999| Badges, avatars, pills                     |
 */
export const radius = {
  xs: 4,
  sm: 6,
  card: 12,
  input: 8,
  button: 8,
  lg: 16,
  pill: 9999,
  navActive: 8,
} as const;

/**
 * Value of `theme.shape.borderRadius`.
 *
 * It is intentionally NOT derived from `radius.input`, even though both are 8
 * today. It does two jobs at once:
 *
 *   a) it multiplies every NUMERIC `sx` radius in the application; and
 *   b) it is the default radius of MUI components this theme does not
 *      override (Paper, Avatar, Skeleton, Accordion, FilledInput,
 *      NativeSelect, PaginationItem, StepButton, SpeedDialAction,
 *      ButtonGroup).
 *
 * Keeping it a separate token means tuning `radius.input` for inputs can
 * never silently rescale hundreds of unrelated surfaces. Do not lower this
 * value without a full radius impact analysis - it shifts the whole app.
 */
export const shapeRadius = 8;

/* ------------------------------------------------------------------ */
/* Elevation tokens                                                     */
/* ------------------------------------------------------------------ */

const lightShadows: string[] = [
  "none",
  "0 1px 2px 0 rgba(0,0,0,0.05)",
  "0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px -1px rgba(0,0,0,0.1)",
  "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)",
  "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)",
  "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)",
  "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)",
  "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)",
  "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
  "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.25)",
];

const darkShadows: string[] = [
  "none",
  "0 1px 2px 0 rgba(0,0,0,0.25)",
  "0 1px 3px 0 rgba(0,0,0,0.30), 0 1px 2px -1px rgba(0,0,0,0.25)",
  "0 4px 6px -1px rgba(0,0,0,0.30), 0 2px 4px -2px rgba(0,0,0,0.25)",
  "0 4px 6px -1px rgba(0,0,0,0.30), 0 2px 4px -2px rgba(0,0,0,0.25)",
  "0 10px 15px -3px rgba(0,0,0,0.30), 0 4px 6px -4px rgba(0,0,0,0.25)",
  "0 10px 15px -3px rgba(0,0,0,0.30), 0 4px 6px -4px rgba(0,0,0,0.25)",
  "0 10px 15px -3px rgba(0,0,0,0.30), 0 4px 6px -4px rgba(0,0,0,0.25)",
  "0 20px 25px -5px rgba(0,0,0,0.30), 0 8px 10px -6px rgba(0,0,0,0.25)",
  "0 20px 25px -5px rgba(0,0,0,0.30), 0 8px 10px -6px rgba(0,0,0,0.25)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
  "0 25px 50px -12px rgba(0,0,0,0.40)",
];

export const elevation = {
  light: lightShadows,
  dark: darkShadows,
} as const;

/* ------------------------------------------------------------------ */
/* Accessibility tokens                                                 */
/* ------------------------------------------------------------------ */

export const focusRing = {
  width: 2,
  offset: 2,
  color: {
    light: primitives.indigo[600],
    dark: primitives.white,
  },
} as const;

export const targetSizes = {
  touch: 44,
  pointer: 32,
  minGap: 8,
} as const;

/* ------------------------------------------------------------------ */
/* Component tokens                                                     */
/* ------------------------------------------------------------------ */

export const componentTokens = {
  button: {
    radius: radius.button,
    fontWeight: 600,
    height: { dense: 32, standard: 40 },
  },
  input: {
    radius: radius.input,
    height: { dense: 32, standard: 40 },
  },
  card: {
    radius: radius.card,
    borderWidth: 1,
  },
  dialog: {
    radius: radius.card,
  },
  table: {
    headerHeight: 44,
    rowHeight: 52,
    headerFontSize: 12,
    headerFontWeight: 600,
    bodyFontSize: 13,
    bodyFontWeight: 400,
  },
  badge: {
    fontSize: 11,
    fontWeight: 600,
    radius: radius.pill,
  },
  /**
   * Default `MuiChip` root geometry (DS-04B / F-16 chip alignment).
   *
   * Value-identical to the previous `radius.sm` literal in `theme.ts`, so
   * every chip keeps its 6px rounded-rect silhouette. Pill-shaped chips
   * (e.g. `StatusBadge`) stay pill because their `sx` sets
   * `componentTokens.badge.radius` and `sx` wins over theme overrides.
   */
  chip: {
    radius: radius.sm,
  },
  navigation: {
    activeRadius: radius.navActive,
    expandedWidth: 240,
    collapsedWidth: 64,
    expandedWidthUltraWide: 260,
  },
  /**
   * Application shell chrome dimensions (DS-02 / finding F-39).
   *
   * Consumed by `src/app/layouts/shellLayout.ts`, which keeps re-exporting
   * `HEADER_HEIGHT` / `MOBILE_HEADER_HEIGHT` so the shell components that
   * import those names are untouched. Values are pixel-exact duplicates of
   * the previous constants: desktop 64, mobile 56.
   */
  shell: {
    headerHeight: 64,
    mobileHeaderHeight: 56,
  },
  tooltip: {
    fontSize: 12,
    radius: radius.sm,
    background: {
      light: primitives.slate[900],
      dark: primitives.slate[200],
    },
    color: {
      light: primitives.slate[50],
      dark: primitives.slate[900],
    },
  },
} as const;
