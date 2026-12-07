import createCache from "@emotion/cache";
import rtlPlugin from "@mui/stylis-plugin-rtl";
import { prefixer } from "stylis";

/* MUI v9 official RTL setup: LTR keeps the normal Emotion cache,
   RTL adds the stylis RTL transformation plugin. */
export const ltrCache = createCache({
  key: "css",
});

export const rtlCache = createCache({
  key: "muirtl",
  stylisPlugins: [prefixer, rtlPlugin],
});
