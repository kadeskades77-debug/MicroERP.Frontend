import { CssBaseline, ThemeProvider } from "@mui/material";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import type { ReactNode } from "react";

import {
  AppSettingsProvider,
  useAppSettings,
} from "./AppSettingsContext";
import { SnackbarProvider } from "./SnackbarContext";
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

  const theme = createAppTheme(direction, themeMode);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SnackbarProvider>{children}</SnackbarProvider>
    </ThemeProvider>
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
