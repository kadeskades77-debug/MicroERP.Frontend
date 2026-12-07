import { CacheProvider } from "@emotion/react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { RenderOptions, RenderResult } from "@testing-library/react";
import { useMemo } from "react";
import type { ReactElement, ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";

import { invalidateFormatLanguage } from "../app/i18n/format";
import { useAppSettings } from "../app/providers/AppSettingsContext";
import { AppSettingsProvider } from "../app/providers/AppSettingsProvider";
import { SnackbarProvider } from "../app/providers/SnackbarProvider";
import { ltrCache, rtlCache } from "../app/theme/emotionCache";
import { createAppTheme } from "../app/theme/theme";
import type { CurrentUser } from "../features/auth/types/auth.types";
import { seedAuth } from "./auth";
import { makeUser } from "./fixtures";

export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnWindowFocus: false,
        gcTime: 0,
      },
    },
  });
}

function TestThemeManager({
  children,
}: {
  children: ReactNode;
}) {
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

export interface RenderTestOptions
  extends Omit<RenderOptions, "wrapper"> {
  route?: string;
  language?: "en" | "ar";
  user?: CurrentUser | null;
  permissions?: string[];
  queryClient?: QueryClient;
}

export type TestRenderResult = RenderResult & {
  queryClient: QueryClient;
};

export async function renderWithProviders(
  ui: ReactElement,
  options: RenderTestOptions = {},
): Promise<TestRenderResult> {
  const {
    route = "/",
    language = "en",
    user,
    permissions,
    queryClient = createTestQueryClient(),
    ...renderOptions
  } = options;

  localStorage.setItem("appLanguage", language);
  invalidateFormatLanguage();

  const resolvedUser =
    permissions !== undefined
      ? makeUser({ permissions })
      : user === undefined
        ? null
        : user;

  await seedAuth(resolvedUser);

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <MemoryRouter initialEntries={[route]}>
        <QueryClientProvider client={queryClient}>
          <AppSettingsProvider>
            <TestThemeManager>{children}</TestThemeManager>
          </AppSettingsProvider>
        </QueryClientProvider>
      </MemoryRouter>
    );
  }

  const result = render(ui, {
    wrapper: Wrapper,
    ...renderOptions,
  });

  return Object.assign(result, { queryClient });
}
