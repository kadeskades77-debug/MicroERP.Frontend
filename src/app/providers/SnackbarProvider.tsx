import {
  Alert,
  Snackbar,
} from "@mui/material";
import { useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";

import {
  SnackbarContext,
  type SnackbarContextValue,
} from "./SnackbarContext";
import { useAppSettings } from "./AppSettingsContext";
import { useTranslation } from "../i18n";
import { typeScale } from "../theme/tokens";

type SnackbarSeverity = "success" | "error" | "warning" | "info";

interface SnackbarState {
  open: boolean;
  message: string;
  severity: SnackbarSeverity;
  id: number;
}

interface AppSnackbarProps {
  open: boolean;
  message: string;
  severity: SnackbarSeverity;
  onClose: () => void;
}

function AppSnackbar({
  open,
  message,
  severity,
  onClose,
}: AppSnackbarProps) {
  const { direction } = useAppSettings();
  const { t } = useTranslation();

  return (
    <Snackbar
      open={open}
      autoHideDuration={4000}
      onClose={onClose}
      anchorOrigin={{
        vertical: "top",
        horizontal: direction === "rtl" ? "left" : "right",
      }}
    >
      <Alert
        onClose={onClose}
        severity={severity}
        closeText={t("common.close")}
        // LM-03: `filled` pairs severity `main` with MUI's contrastText
        // (near-black at threshold 3), giving error ~4.05:1 black-on-red.
        // `standard` inherits the theme's statusSoft background +
        // statusOnSoft foreground/icon pairing (8.2-13.5:1 both modes).
        variant="standard"
        sx={{
          width: "100%",
          minWidth: 280,
          fontWeight: typeScale.body.fontWeight,
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
}

interface SnackbarProviderProps {
  children: ReactNode;
}

export function SnackbarProvider({
  children,
}: SnackbarProviderProps) {
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    severity: "info",
    id: 0,
  });

  const showSnackbar = useCallback(
    (message: string, severity: SnackbarSeverity = "info") => {
      setSnackbar((prev) => ({
        open: true,
        message,
        severity,
        id: prev.id + 1,
      }));
    },
    [],
  );

  const showSuccess = useCallback(
    (message: string) => {
      showSnackbar(message, "success");
    },
    [showSnackbar],
  );

  const showError = useCallback(
    (message: string) => {
      showSnackbar(message, "error");
    },
    [showSnackbar],
  );

  const handleClose = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const value = useMemo<SnackbarContextValue>(
    () => ({
      showSnackbar,
      showSuccess,
      showError,
    }),
    [showSnackbar, showSuccess, showError],
  );

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      <AppSnackbar
        key={snackbar.id}
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </SnackbarContext.Provider>
  );
}
