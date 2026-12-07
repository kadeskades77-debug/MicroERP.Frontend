import { CacheProvider } from "@emotion/react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useMemo } from "react";
import type { ReactNode } from "react";

import { useAppSettings } from "./AppSettingsContext";
import { AppSettingsProvider } from "./AppSettingsProvider";
import { SnackbarProvider } from "./SnackbarProvider";
import { ltrCache, rtlCache } from "../theme/emotionCache";
import { createAppTheme } from "../theme/theme";

interface AppProvidersProps {
  children: ReactNode;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ThemeManager({ children }: { children: ReactNode }) {
  const { direction, themeMode } = useAppSettings();

  const theme = useMemo(
    () => createAppTheme(direction, themeMode),
    [direction, themeMode],
  );

  return (
    <CacheProvider value={direction === "rtl" ? rtlCache : ltrCache}>
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        <SnackbarProvider>{children}</SnackbarProvider>
      </ThemeProvider>
    </CacheProvider>
  );
}

export function AppProviders({
  children,
}: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <AppSettingsProvider>
        <ThemeManager>{children}</ThemeManager>
      </AppSettingsProvider>
    </QueryClientProvider>
  );
}
