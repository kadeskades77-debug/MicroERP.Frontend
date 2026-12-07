import { Box, Button } from "@mui/material";
import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

import { PageError } from "../../components";
import { useTranslation } from "../i18n";

/**
 * Application-level error boundary (Global Sweep-01 / A5).
 *
 * Catches render-time exceptions thrown anywhere below the providers
 * (app bootstrap, router tree, layout and pages) and replaces the crashed
 * subtree with a safe, user-facing fallback instead of a white screen.
 *
 * It renders inside `AppProviders`, so the fallback keeps the existing
 * theme (light/dark), direction (LTR/RTL), i18n (EN/AR) and the existing
 * shared `PageError` UI. Routing and shell structure are untouched: the
 * fallback only substitutes the failed subtree until the user navigates
 * away (Home performs a full navigation, which resets the tree).
 */
interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

function ErrorFallback() {
  const { t } = useTranslation();

  const goHome = () => {
    window.location.assign("/");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        px: 2,
        backgroundColor: "background.default",
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 480 }}>
        <PageError />
      </Box>
      <Button variant="contained" onClick={goHome}>
        {t("common.home")}
      </Button>
    </Box>
  );
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(
      "AppErrorBoundary caught an error:",
      error,
      info.componentStack,
    );
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }

    return this.props.children;
  }
}
