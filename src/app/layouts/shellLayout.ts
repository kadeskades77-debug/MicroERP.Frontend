import type { Theme } from "@mui/material/styles";

import { componentTokens, focusRing, targetSizes } from "../theme/tokens";

/**
 * Shell-level layout constants derived from Foundation-01 tokens.
 * Presentation only: these never influence permissions or routing.
 */
export const DRAWER_WIDTH =
  componentTokens.navigation.expandedWidth;
export const COLLAPSED_WIDTH =
  componentTokens.navigation.collapsedWidth;
export const NAV_ACTIVE_RADIUS =
  componentTokens.navigation.activeRadius;
export const SHELL_TOUCH_TARGET = targetSizes.touch;
/** Desktop / tablet chrome height (64px), token: `componentTokens.shell`. */
export const HEADER_HEIGHT = componentTokens.shell.headerHeight;
/** Small-screen chrome height (56px), token: `componentTokens.shell`. */
export const MOBILE_HEADER_HEIGHT =
  componentTokens.shell.mobileHeaderHeight;

/**
 * Stable id for the temporary mobile drawer paper so the TopBar menu
 * trigger can reference it via `aria-controls`.
 */
export const MOBILE_DRAWER_ID = "app-mobile-navigation";

export const shellFocusRing = {
  "& .MuiButtonBase-root:focus-visible, & a:focus-visible": {
    outline: `${focusRing.width}px solid`,
    outlineOffset: focusRing.offset,
    outlineColor: (theme: Theme) =>
      focusRing.color[
        theme.palette.mode === "dark" ? "dark" : "light"
      ],
  },
};
