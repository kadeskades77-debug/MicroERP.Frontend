import Cancel from "@mui/icons-material/Cancel";
import {
  alpha,
  createTheme,
  darken,
  lighten,
  type Theme,
} from "@mui/material/styles";
import { createElement } from "react";

import { translations, type SupportedLanguage } from "../i18n/translations";
import {
  bodyFontSizePx,
  componentTokens,
  elevation,
  focusRing,
  primitives,
  radius,
  resolveFontFamily,
  semantic,
  shapeRadius,
  spacingBase,
  spacingScale,
  targetSizes,
  typeScale,
} from "./tokens";

type ThemeMode = "light" | "dark";
type Direction = "ltr" | "rtl";

/**
 * Shell reduced-motion strategy (Global-05 / finding B7C).
 *
 * Scoped to the application shell (banner, navigation landmark, drawer
 * surfaces, shell popovers and tooltips) so non-essential motion is
 * minimized for `prefers-reduced-motion: reduce` users while normal users
 * keep every existing transition. Only timing is reduced - component state,
 * focus, open/closed behaviour and layout stay exactly the same - and the
 * rule is CSS-only (no animation library is introduced).
 */
const shellReducedMotion = {
  animationDuration: "0.01ms !important",
  animationIterationCount: "1 !important",
  transitionDuration: "0.01ms !important",
  transitionDelay: "0s !important",
} as const;

/* ------------------------------------------------------------------ */
/* Shared pagination localization (Global-05 / finding B7D)            */
/* ------------------------------------------------------------------ */

/**
 * MUI ships English-only pagination defaults (`"pagination navigation"`,
 * `"Go to page 3"`, `"Rows per page:"`, `"1-10 of 20"`), so every page
 * that does not pass its own labels silently falls back to English.
 * These defaults are resolved once per theme from the active locale, so
 * EN and AR users both get translated pagination labels without any page
 * being touched. Explicit page-level props still win over these defaults,
 * and page sizes / navigation behaviour are unchanged.
 *
 * `AppSettingsProvider.languageToDirection` guarantees a 1:1 mapping
 * (en -> ltr, ar -> rtl), which is what lets the theme - created outside
 * React - derive the locale from `direction`.
 */
const displayNumberFormatter = new Intl.NumberFormat("en-US");

type PaginationItemType =
  | "page"
  | "first"
  | "last"
  | "next"
  | "previous"
  | "start-ellipsis"
  | "end-ellipsis";

function interpolate(
  template: string,
  params: Record<string, string>,
): string {
  return template.replace(
    /\{(\w+)\}/g,
    (_, key: string) => params[key] ?? `{${key}}`,
  );
}

function createPaginationDefaults(direction: Direction) {
  const language: SupportedLanguage = direction === "rtl" ? "ar" : "en";
  const labels = translations[language];

  const getItemAriaLabel = (
    type: PaginationItemType,
    page?: number | null,
    selected?: boolean,
  ): string => {
    switch (type) {
      case "page":
        return selected
          ? interpolate(labels.pagination.currentPage, {
              page: String(page),
            })
          : interpolate(labels.pagination.goToPage, { page: String(page) });
      case "first":
        return labels.pagination.firstPage;
      case "last":
        return labels.pagination.lastPage;
      case "previous":
        return labels.pagination.previousPage;
      case "next":
        return labels.pagination.nextPage;
      default:
        // Decorative ellipsis: keep it unlabeled in every locale.
        return "";
    }
  };

  return {
    item: {
      "aria-label": labels.pagination.navigation,
      getItemAriaLabel,
    },
    table: {
      getItemAriaLabel,
      labelRowsPerPage: labels.common.rowsPerPage,
      labelDisplayedRows: ({
        from,
        to,
        count,
      }: {
        from: number;
        to: number;
        count: number;
      }) =>
        interpolate(labels.common.displayedRows, {
          from: displayNumberFormatter.format(from),
          to: displayNumberFormatter.format(to),
          count:
            count === -1
              ? `more than ${displayNumberFormatter.format(to)}`
              : displayNumberFormatter.format(count),
        }),
    },
  };
}

export function createAppTheme(
  direction: Direction,
  mode: ThemeMode = "light",
) {
  const isLight = mode === "light";
  const surface = isLight ? semantic.surface.light : semantic.surface.dark;
  const textColor = isLight ? semantic.text.light : semantic.text.dark;
  const border = isLight ? semantic.border.light : semantic.border.dark;
  const tooltipBg = isLight
    ? componentTokens.tooltip.background.light
    : componentTokens.tooltip.background.dark;
  const tooltipFg = isLight
    ? componentTokens.tooltip.color.light
    : componentTokens.tooltip.color.dark;
  const shadows = (isLight
    ? elevation.light
    : elevation.dark) as Theme["shadows"];
  const table = componentTokens.table;
  const input = componentTokens.input;
  const button = componentTokens.button;
  const statusSoft = isLight
    ? semantic.statusSoft.light
    : semantic.statusSoft.dark;
  // Foreground paired with `statusSoft` (deep tone on pale tint in light,
  // pale tone on deep tint in dark). Documented AA pairing, LM-01/LM-02.
  const statusOnSoft = isLight
    ? semantic.statusOnSoft.light
    : semantic.statusOnSoft.dark;
  const controlLineBox = "1.4375em";
  const blockInset = (height: number) =>
    `calc((${height}px - ${controlLineBox}) / 2)`;
  const fieldFocusRing = {
    outline: `${focusRing.width}px solid ${focusRing.color[mode]}`,
    outlineOffset: focusRing.offset,
  };
  const pagination = createPaginationDefaults(direction);
  // Accessible name for the Chip delete affordance. Resolved once per theme
  // from the active locale through the same 1:1 direction -> language mapping
  // the pagination defaults use, so every deletable chip names its delete
  // action in EN and AR without any page passing its own `deleteIcon`.
  const chipDeleteLanguage: SupportedLanguage =
    direction === "rtl" ? "ar" : "en";
  const chipDeleteLabel = translations[chipDeleteLanguage].common.remove;

  return createTheme({
    direction,
    focusVisible: {
      outlineColor: focusRing.color[mode],
      outlineWidth: focusRing.width,
      outlineOffset: focusRing.offset,
    },
    palette: {
      mode,
      // 6C-A / DM-SC-01 + R-A3: `#4F46E5` is only 2.33:1 on the slate-800
      // dark card (and 1.82:1 on an `action.hover` tile) — below the 3:1
      // non-text floor and far below 4.5:1 for the many raw `primary.main`
      // text/icon call-sites (breadcrumb hover, row-action icons, focused
      // outlined-input border, module mini-KPI glyphs). Dark mode therefore
      // lightens `main` by the smallest step that clears 4.5:1 on the card
      // AND 4.5:1 on a 6% hover composite (WCAG 2.x relative luminance):
      //   lighten(#4F46E5, 0.45) = #9E99F1 → card 5.77:1, canvas 7.55:1,
      //   input 6.90:1, hover #2C3647 4.80:1 (all pass).
      // `light`/`dark`/`contrastText` are unchanged (brand.soft stays the
      // light-mode tile; brand.active indigo-800 stays the hover shade).
      // Every surface that pairs `primary.main` as a BACKGROUND with
      // `primary.contrastText` (white) is pinned to the raw
      // `semantic.brand.primary` below (contained Button, filled primary
      // Chip, PaginationItem selected) so white keeps 6.29:1 — the exact
      // DM-F-002 pin discipline. sx call-sites that set
      // `bgcolor: "primary.main"` + `color: "primary.contrastText"` (Sidebar
      // selected nav & logo tiles, TopBar avatar, App loader logo,
      // HolidayCalendar today-pill) cannot be pinned from the theme and are
      // 6C-B cross-file dependencies (see phase report).
      primary: {
        main: isLight
          ? semantic.brand.primary
          : lighten(semantic.brand.primary, 0.45),
        light: semantic.brand.soft,
        dark: semantic.brand.active,
        contrastText: primitives.white,
      },
      // Secondary accent is the neutral "text secondary" tier (mode-aware) and
      // uses the soft input surface as its tinted tile background.
      secondary: {
        main: textColor.secondary,
        light: surface.input,
      },
      // DM-F-002 + 6C-A / R-A1: dark mode lightens the status `main` colors
      // for text legibility. The smallest lighten step that clears 4.5:1 on
      // BOTH the slate-800 card and the new 6% row-hover composite (#2C3647)
      // is applied to each (WCAG 2.x relative luminance):
      //   error   lighten(0.42) -> #EB8181  card 5.57  hover 4.63
      //   success lighten(0.20) -> #45B56E  card 5.63  hover 4.69
      //   warning lighten(0.15) -> #DF8B2B  card 5.48  hover 4.56
      //   info    lighten(0.05) -> #1AAAEA  card 5.56  hover 4.63
      // (Pre-6C-A: error 0.30 / success 0.05 passed on the card only and
      // dropped to 3.55–4.13:1 on a hovered row; warning & info were unlifted
      // and failed on hover too.) Light mode keeps the raw semantic tokens
      // (error 4.83:1, success 3.30:1, warning 3.19:1, info 6.71:1 on white —
      // unchanged; light-mode status-text AA is a separate non-dark concern).
      // White-on-status backgrounds (contained error/success Button, filled
      // status Chips, MuiBadge error) are pinned to the RAW semantic tokens
      // below so white pairing is preserved (4.83 / 6.04 / 5.88 / 4.83) —
      // the lightened `main` only reaches text/icon/outline use.
      success: {
        main: isLight
          ? semantic.status.success
          : lighten(semantic.status.success, 0.2),
      },
      warning: {
        main: isLight
          ? semantic.status.warning
          : lighten(semantic.status.warning, 0.15),
      },
      error: {
        main: isLight
          ? semantic.status.error
          : lighten(semantic.status.error, 0.42),
      },
      info: {
        main: isLight
          ? semantic.status.info
          : lighten(semantic.status.info, 0.05),
      },
      background: {
        default: surface.canvas,
        paper: surface.card,
      },
      // 6C-A / R-A1 + R-A2: MUI's dark default `action.hover`
      // rgba(255,255,255,0.08) composites to #303A4B over the slate-800
      // card, which dropped hover-row text to 3.55–4.47:1 (R-A1) and
      // `text.secondary` on `action.hover` panels to 4.47:1 (R-A2).
      // Dark hover is now 6% white → #2C3647, on which the retuned status
      // mains above (4.56–4.69:1) and `text.secondary` slate-400 (4.75:1)
      // all keep AA. Light explicitly restates MUI's 0.04 default so the
      // table-row override below keeps matching this value per mode.
      action: {
        hover: isLight ? "rgba(0, 0, 0, 0.04)" : "rgba(255, 255, 255, 0.06)",
      },
      text: {
        primary: textColor.primary,
        secondary: textColor.secondary,
        disabled: textColor.disabled,
      },
      divider: border.default,
    },
    typography: {
      fontFamily: resolveFontFamily(direction),
      // MUI requires a NUMBER here (it derives `pxToRem` from it); the value
      // is the same constant `typeScale.body.fontSize` is built from (F-35).
      fontSize: bodyFontSizePx,
      h1: { ...typeScale.displayHero, letterSpacing: "-0.025em" },
      h2: { ...typeScale.pageTitle, letterSpacing: "-0.025em" },
      h3: { ...typeScale.section, letterSpacing: "-0.02em" },
      h4: { fontWeight: 700, letterSpacing: "-0.02em", fontSize: "1.5rem" },
      h5: { fontWeight: 600, letterSpacing: "-0.01em" },
      h6: { fontWeight: 600, fontSize: "1rem" },
      subtitle1: { fontWeight: 500 },
      subtitle2: { fontWeight: 500, fontSize: "0.8125rem" },
      body1: { fontSize: typeScale.body.fontSize, lineHeight: 1.6 },
      body2: { fontSize: "0.8125rem", color: textColor.secondary },
      caption: {
        fontSize: typeScale.caption.fontSize,
        color: textColor.secondary,
      },
      overline: {
        fontSize: "0.6875rem",
        fontWeight: 600,
        letterSpacing: "0.08em",
        textTransform: "uppercase" as const,
      },
      button: { fontWeight: componentTokens.button.fontWeight },
    },
    // Numeric `sx` radii are MULTIPLIED by this value (`radius.input` is not
    // used here on purpose - see `shapeRadius` in tokens.ts), and it is also
    // the default radius of MUI components this theme does not override.
    shape: { borderRadius: shapeRadius },
    // One base for both `theme.spacing(n)` and `spacingScale` (DS-02).
    spacing: spacingBase,
    shadows,
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          "*": {
            boxSizing: "border-box",
          },
          body: {
            backgroundColor: surface.canvas,
          },
          ":focus-visible": {
            outline: `${focusRing.width}px solid ${focusRing.color[mode]}`,
            outlineOffset: focusRing.offset,
          },
          "::-webkit-scrollbar": {
            width: 6,
            height: 6,
          },
          "::-webkit-scrollbar-track": {
            background: "transparent",
          },
          "::-webkit-scrollbar-thumb": {
            // LM-08: the thumb is an interactive boundary, so light mode
            // uses slate-500 (4.55:1 on the canvas, 4.76:1 on white) instead
            // of the 1.4:1 slate-300, with slate-600 on hover. At the fixed
            // 6px track size this stays visually quiet. DM-F-006: dark mode
            // now mirrors that with slate-500 (3.07:1 on the slate-800 card,
            // 4.02:1 on the slate-950 canvas) and slate-400 on hover
            // (5.71:1 / 7.47:1), replacing the legacy border tokens
            // (slate-700 1.41:1 / 1.85:1, slate-600 hover 1.93:1 / 2.53:1)
            // that failed the 3:1 non-text minimum on both surfaces.
            background: primitives.slate[500],
            // Deliberately literal: exactly half the 6px track declared above,
            // so the thumb stays fully round at its rendered size. It is not a
            // semantic surface radius and does not belong in `radius`.
            borderRadius: 3,
            "&:hover": {
              background: isLight
                ? primitives.slate[600]
                : primitives.slate[400],
            },
          },
          "@media (prefers-reduced-motion: reduce)": {
            "header, header *": shellReducedMotion,
            "nav, nav *": shellReducedMotion,
            ".MuiDrawer-root, .MuiDrawer-root *": shellReducedMotion,
            ".MuiMenu-root, .MuiMenu-root *": shellReducedMotion,
            ".MuiTooltip-tooltip": shellReducedMotion,
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            borderInlineEnd: "none",
          },
        },
      },
      MuiButtonBase: {
        styleOverrides: {
          root: {
            // Shared touch-target normalization (Global-05 / finding B8).
            // Every interactive control that derives from ButtonBase
            // (Button, IconButton, ListItemButton, MenuItem, Tab, Checkbox,
            // Radio, Switch, PaginationItem, ...) is guaranteed at least a
            // targetSizes.touch (44x44) hit area while its rendered size -
            // and therefore existing visual density and compact table
            // actions - stays exactly as designed. `inset: 0` + `margin:
            // auto` centres the invisible box without directional or
            // transform properties, so LTR and RTL behave identically, and
            // controls that are already 44px or larger are not grown.
            "&::after": {
              content: '""',
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              width: `max(100%, ${targetSizes.touch}px)`,
              height: `max(100%, ${targetSizes.touch}px)`,
              margin: "auto",
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: componentTokens.card.radius,
            border: `1px solid ${border.default}`,
            boxShadow: "none",
          },
        },
      },
      MuiCardContent: {
        styleOverrides: {
          root: {
            padding: "20px 24px",
            "&:last-child": {
              paddingBottom: "20px",
            },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: "none",
            fontWeight: componentTokens.button.fontWeight,
            borderRadius: componentTokens.button.radius,
            padding: `${spacingScale.sm}px ${spacingScale.lg}px`,
            fontSize: typeScale.body.fontSize,
            boxShadow: "none",
            "&:hover": {
              boxShadow: "none",
            },
          },
          contained: {
            "&:hover": {
              boxShadow: `0 4px 6px -1px ${alpha(semantic.brand.primary, 0.3)}`,
            },
          },
          outlined: {
            // LM-04: an outlined control's border is a UI-component boundary
            // and needs >=3:1 against the white paper / slate-50 canvas in
            // light mode. slate-500 is 4.76:1 on white (4.55:1 on canvas),
            // slate-600 strengthens it further on hover.
            // 6C-A / R-A3 + DM-SC-06: dark mode previously kept the legacy
            // `border.default` slate-700 (#334155) — only 1.85:1 on the
            // slate-950 canvas and 1.41:1 on the slate-800 card, below the
            // 3:1 non-text floor. Dark now uses slate-500 (#64748B):
            //   canvas 4.02:1 · card 3.07:1 · header/input 3.75:1 (all pass),
            // with slate-400 (#94A3B8) on hover (7.47:1 canvas / 6.96:1
            // header). The label is `primary.main`, which 6C-A lifts to
            // #9E99F1 (5.77:1 card / 7.55:1 canvas), so outlined text clears
            // 4.5:1 in dark for the first time. Disabled keeps the softer
            // slate-600 boundary (WCAG exempts disabled controls).
            borderColor: primitives.slate[500],
            "&:hover": {
              borderColor: isLight
                ? primitives.slate[600]
                : primitives.slate[400],
              backgroundColor: isLight
                ? "rgba(0,0,0,0.02)"
                : "rgba(255,255,255,0.05)",
            },
            "&.Mui-disabled": {
              // Disabled keeps the legacy soft boundary so it still reads
              // as inert next to enabled outlined buttons.
              borderColor: border.default,
            },
          },
          sizeSmall: {
            padding: "4px 10px",
            minHeight: button.height.dense,
          },
          sizeMedium: {
            minHeight: button.height.standard,
          },
        },
        defaultProps: {
          disableElevation: true,
        },
        variants: [
          // 6C-A / DM-SC-01: dark lifts `primary.main` to #9E99F1, on which
          // white drops to 2.54:1. Pin the contained-primary background +
          // hover to the raw brand tokens so both modes keep today's exact
          // appearance and white pairing (6.29:1 base / 7.90:1 hover).
          {
            props: { variant: "contained", color: "primary" },
            style: {
              backgroundColor: semantic.brand.primary,
              "&:not(.Mui-disabled):hover": {
                backgroundColor: semantic.brand.hover,
              },
            },
          },
          // DM-F-002: dark mode lightens `palette.error/success.main` for
          // text legibility, but contained buttons pair that background with
          // white contrastText - on the lightened shades white drops to
          // 3.23:1 (error) / 3.13:1 (success), and the auto-derived hover
          // (darken(main, 0.3)) would even render lighter than the pinned
          // base. Pin background + hover to the semantic tokens so both
          // modes keep today's exact appearance and white pairing
          // (4.83:1 / 3.30:1 on the base, 8.28:1 / 6.04:1 on hover; the
          // tokens equal the light-mode `main`, so light is unchanged).
          // 6C-A: success base was 3.30:1 (white on #16A34A) — below AA for
          // the 14px/600 label (B-APPROVE / DM-SC-05). Darkening to
          // darken(0.2) lifts white to 4.90:1 (hover darken(0.3) 6.04:1);
          // applied in BOTH modes because the 3.30:1 pairing fails in light
          // too (authorized light-mode contrast fix). Error stays on the raw
          // token (white 4.83:1, already AA).
          {
            props: { variant: "contained", color: "error" },
            style: {
              backgroundColor: semantic.status.error,
              "&:not(.Mui-disabled):hover": {
                backgroundColor: darken(semantic.status.error, 0.3),
              },
            },
          },
          {
            props: { variant: "contained", color: "success" },
            style: {
              backgroundColor: darken(semantic.status.success, 0.2),
              "&:not(.Mui-disabled):hover": {
                backgroundColor: darken(semantic.status.success, 0.3),
              },
            },
          },
          // 6C-A / DM-SC-04: contained-warning (ConfirmDialog amber, ~20 call
          // sites) rendered white on raw amber-600 = 3.19:1 (<4.5) in both
          // modes. Pin to darken(0.3) — same shade the LM-05 filled-warning
          // chip already uses — white 5.88:1 base / 9.14:1 hover.
          {
            props: { variant: "contained", color: "warning" },
            style: {
              backgroundColor: darken(semantic.status.warning, 0.3),
              "&:not(.Mui-disabled):hover": {
                backgroundColor: darken(semantic.status.warning, 0.5),
              },
            },
          },
        ],
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: radius.button,
            padding: 8,
          },
          sizeSmall: {
            padding: 6,
          },
        },
      },
      MuiCheckbox: {
        styleOverrides: {
          root: {
            minWidth: targetSizes.touch,
            minHeight: targetSizes.touch,
          },
        },
      },
      MuiRadio: {
        styleOverrides: {
          root: {
            minWidth: targetSizes.touch,
            minHeight: targetSizes.touch,
          },
        },
      },
      MuiChip: {
        // MUI's Chip only clones its delete icon with a className/onClick, so
        // the delete affordance shipped without an accessible name. Named once
        // here so every deletable chip gets one; MUI renders `deleteIcon` only
        // when `onDelete` is set, so non-deletable chips are untouched.
        defaultProps: {
          deleteIcon: createElement(Cancel, {
            titleAccess: chipDeleteLabel,
          }),
        },
        styleOverrides: {
          root: {
            fontWeight: 500,
            borderRadius: componentTokens.chip.radius,
            fontSize: "0.75rem",
            height: 24,
            // LM-05: filled success/warning chips (`StatusBadge` and every
            // `color="success|warning"` chip) render MUI's auto contrastText
            // (white) over `palette.*.main`. White only reaches 3.30:1 on
            // green-600 and 3.19:1 on amber-600 - below AA 4.5:1 for the 11px
            // badge text. Using the palette's own dark shade (what MUI already
            // derives as `palette.success.dark`: darken(main, 0.3)) keeps white
            // text and the status hue: 6.04:1 / 5.91:1 in Light and Dark Mode.
            // `info` (6.71:1) already passes AA and is deliberately
            // untouched; outlined variants stay transparent. DM-F-002: dark
            // mode lightens `palette.error.main` for text legibility, so the
            // filled error chip (`StatusBadge danger` and every
            // `color="error"` chip) is pinned to the semantic token the same
            // way - white label text keeps 4.83:1 instead of dropping to
            // 3.23:1 on the lightened shade (light mode `main` already IS
            // the token, so its rendering is unchanged).
            "&.MuiChip-filled.MuiChip-colorSuccess": {
              backgroundColor: darken(semantic.status.success, 0.3),
              color: primitives.white,
            },
            "&.MuiChip-filled.MuiChip-colorWarning": {
              backgroundColor: darken(semantic.status.warning, 0.3),
              color: primitives.white,
            },
            "&.MuiChip-filled.MuiChip-colorError": {
              backgroundColor: semantic.status.error,
              color: primitives.white,
            },
            // 6C-A / DM-SC-01: a filled primary Chip pairs `primary.main`
            // with white contrastText. Dark lifts `main` to #9E99F1 (white
            // 2.54:1), so pin background to the raw brand token — white keeps
            // 6.29:1; light `main` already IS the token (unchanged).
            "&.MuiChip-filled.MuiChip-colorPrimary": {
              backgroundColor: semantic.brand.primary,
              color: primitives.white,
            },
          },
          sizeSmall: {
            height: 20,
            fontSize: "0.6875rem",
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          size: "small",
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: input.radius,
            fontSize: typeScale.body.fontSize,
            backgroundColor: surface.input,
            // 6C-A / DM-SC-06: dark resting border `border.default`
            // (slate-700 #334155) is 1.72:1 on the slate-900 input fill —
            // below the 3:1 non-text minimum (WCAG 1.4.11). Dark now rests
            // on slate-500 (#64748B, 3.75:1) and hovers to slate-400
            // (#94A3B8, 6.96:1); light keeps border.default / border.strong
            // unchanged (verified below).
            "& fieldset.MuiOutlinedInput-notchedOutline": {
              borderColor: isLight
                ? border.default
                : primitives.slate[500],
            },
            "&:hover:not(.Mui-focused):not(.Mui-error):not(.Mui-disabled) fieldset.MuiOutlinedInput-notchedOutline":
              {
                borderColor: isLight
                  ? border.strong
                  : primitives.slate[400],
              },
            "&.Mui-focused fieldset.MuiOutlinedInput-notchedOutline": {
              // Dark focus border uses the same lifted brand shade 6C-A
              // gives `palette.primary.main` (#9E99F1 = 6.90:1 on the input
              // fill); the raw token was 2.84:1 (<3:1). Light unchanged.
              borderColor: isLight
                ? semantic.brand.primary
                : lighten(semantic.brand.primary, 0.45),
              borderWidth: 2,
            },
            "&.Mui-error fieldset.MuiOutlinedInput-notchedOutline": {
              borderColor: semantic.status.error,
            },
            "&:has(:focus-visible)": fieldFocusRing,
            "& .MuiSelect-select:focus-visible": {
              outline: 0,
            },
            minHeight: input.height.standard,
            "&:not(.MuiInputBase-multiline) .MuiOutlinedInput-input": {
              paddingBlock: blockInset(input.height.standard),
            },
          },
          sizeSmall: {
            minHeight: input.height.dense,
            "&:not(.MuiInputBase-multiline) .MuiOutlinedInput-input": {
              paddingBlock: blockInset(input.height.dense),
            },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            fontSize: typeScale.body.fontSize,
          },
          outlined: {
            "&:not(.MuiInputLabel-sizeSmall):not(.MuiInputLabel-shrink)": {
              transform: `translate(14px, ${blockInset(input.height.standard)}) scale(1)`,
            },
            "&.MuiInputLabel-sizeSmall:not(.MuiInputLabel-shrink)": {
              transform: `translate(14px, ${blockInset(input.height.dense)}) scale(1)`,
            },
          },
        },
      },
      MuiFormHelperText: {
        styleOverrides: {
          root: {
            fontSize: typeScale.caption.fontSize,
            fontWeight: typeScale.caption.fontWeight,
          },
        },
      },
      MuiAutocomplete: {
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-root": {
              paddingBlock: 0,
            },
            "& .MuiOutlinedInput-root.MuiInputBase-sizeSmall": {
              paddingBlock: 0,
            },
          },
        },
      },
      MuiTable: {
        styleOverrides: {
          root: {
            fontSize: `${table.bodyFontSize}px`,
          },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            "& .MuiTableCell-root": {
              fontWeight: table.headerFontWeight,
              fontSize: `${table.headerFontSize}px`,
              height: `${table.headerHeight}px`,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: textColor.secondary,
              borderBottom: `1px solid ${border.default}`,
              backgroundColor: surface.tableHeader,
              padding: "10px 16px",
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderColor: border.default,
            fontSize: `${table.bodyFontSize}px`,
            fontWeight: table.bodyFontWeight,
            fontVariantNumeric: "tabular-nums",
          },
          sizeMedium: {
            padding: "12px 16px",
            height: `${table.rowHeight}px`,
          },
        },
        // Logical default alignment for cells without an explicit `align`
        // prop; explicit align variants are emitted earlier and keep winning.
        variants: [
          {
            props: { align: "inherit" },
            style: { textAlign: "start" },
          },
        ],
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            "&:last-child .MuiTableCell-body": {
              borderBottom: "none",
            },
          },
        },
      },
      MuiTableBody: {
        styleOverrides: {
          root: {
              // Matches palette.action.hover (static per mode) so rows flagged
            // with MUI's `hover` prop and unflagged rows look identical.
            // 6C-A / R-A1: dark 0.08 -> 0.06 so status text keeps AA on hover.
            "& .MuiTableRow-root:not(.MuiTableRow-selected):hover": {
              backgroundColor: isLight
                ? "rgba(0, 0, 0, 0.04)"
                : "rgba(255, 255, 255, 0.06)",
            },
          },
        },
      },
      // 6C-A / DM-SH-001: the NotificationsMenu unread dot uses
      // `<Badge color="error" badgeContent>`, which MUI renders with white
      // `contrastText` on `palette.error.main`. In dark mode `main` is
      // lightened to #EB8A8A (white 2.78:1 < 4.5). Pin background to the raw
      // semantic error token so white keeps 4.83:1; light `main` already IS
      // the token (unchanged).
      MuiBadge: {
        styleOverrides: {
          colorError: {
            backgroundColor: semantic.status.error,
            color: primitives.white,
          },
        },
      },
      MuiPagination: {
        defaultProps: pagination.item,
      },
      MuiTablePagination: {
        defaultProps: pagination.table,
        styleOverrides: {
          root: {
            fontSize: `${table.bodyFontSize}px`,
          },
        },
      },
      MuiPaginationItem: {
        styleOverrides: {
          root: {
            fontSize: `${table.bodyFontSize}px`,
            // 6C-A: selected page number pairs `primary.main` bg with
            // `contrastText` white. Dark lifts main to #9E99F1 (white
            // 2.54:1); pin bg to the raw brand token so white keeps
            // 6.29:1 in both modes. (Nested under `root` like the Chip
            // class-key pins; MUI's TS override types reject sibling
            // class keys here.)
            "&.MuiPaginationItem-page.Mui-selected": {
              backgroundColor: semantic.brand.primary,
              color: primitives.white,
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: componentTokens.dialog.radius,
            border: `1px solid ${isLight ? border.default : primitives.slate[500]}`,
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            fontWeight: typeScale.section.fontWeight,
            fontSize: typeScale.section.fontSize,
            padding: "20px 24px 12px",
          },
        },
      },
      MuiDialogContent: {
        styleOverrides: {
          root: {
            padding: "12px 24px 20px",
          },
        },
      },
      MuiDialogActions: {
        styleOverrides: {
          root: {
            padding: "12px 24px 20px",
            gap: spacingScale.sm,
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: radius.input,
            border: `1px solid ${isLight ? border.default : primitives.slate[500]}`,
            boxShadow: shadows[5],
            marginTop: 4,
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            fontSize: typeScale.body.fontSize,
            padding: "8px 14px",
            borderRadius: radius.input,
            marginInline: 4,
            width: "calc(100% - 8px)",
          },
        },
      },
      // DS-04B / finding F-16. Single source for the Tab metrics that three
      // report pages each repeated as a page-level `& .MuiTab-root` sx block.
      // The rendered values are unchanged (44 / none / 500): `targetSizes.touch`
      // is the 44px minimum hit area the blocks hard-coded, and
      // `typeScale.body.fontWeight` is the 500 those blocks hard-coded. A page
      // `sx` still wins where a page deliberately differs (evaluation reports
      // keep their 48px tabs). Selected / hover / disabled / focus states and
      // direction-aware layout come from MUI and are untouched here.
      MuiTab: {
        styleOverrides: {
          root: {
            minHeight: targetSizes.touch,
            textTransform: "none",
            fontWeight: typeScale.body.fontWeight,
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            fontSize: componentTokens.tooltip.fontSize,
            fontWeight: 500,
            borderRadius: componentTokens.tooltip.radius,
            padding: "6px 10px",
            backgroundColor: tooltipBg,
            color: tooltipFg,
          },
          arrow: {
            color: tooltipBg,
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            borderRadius: radius.xs,
            backgroundColor: isLight
              ? semantic.border.light.default
              : semantic.border.dark.subtle,
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: radius.input,
            fontSize: typeScale.body.fontSize,
            fontWeight: typeScale.body.fontWeight,
          },
        },
        // LM-02: pale `statusSoft` backgrounds need the paired
        // `statusOnSoft` foreground/icon, not MUI's default status-main
        // icon (info ~2.2:1, success ~2.7:1, warning ~2.6:1 on the 50-tint).
        // With this pairing: text 8.2-13.5:1 and icons (opacity 0.9)
        // 6.4-11.1:1 in BOTH modes (light: deep-on-pale, dark: pale-on-deep).
        variants: [
          {
            props: { severity: "success", variant: "standard" },
            style: {
              backgroundColor: statusSoft.success,
              color: statusOnSoft.success,
              "& .MuiAlert-icon": { color: statusOnSoft.success },
            },
          },
          {
            props: { severity: "warning", variant: "standard" },
            style: {
              backgroundColor: statusSoft.warning,
              color: statusOnSoft.warning,
              "& .MuiAlert-icon": { color: statusOnSoft.warning },
            },
          },
          {
            props: { severity: "error", variant: "standard" },
            style: {
              backgroundColor: statusSoft.error,
              color: statusOnSoft.error,
              "& .MuiAlert-icon": { color: statusOnSoft.error },
            },
          },
          {
            props: { severity: "info", variant: "standard" },
            style: {
              backgroundColor: statusSoft.info,
              color: statusOnSoft.info,
              "& .MuiAlert-icon": { color: statusOnSoft.info },
            },
          },
        ],
      },
    },
  });
}
