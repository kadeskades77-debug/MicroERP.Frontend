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

type SnackbarSeverity = "success" | "error" | "warning" | "info";

interface SnackbarState {
  open: boolean;
  message: string;
  severity: SnackbarSeverity;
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
  return (
    <Snackbar
      open={open}
      autoHideDuration={4000}
      onClose={onClose}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
    >
      <Alert
        onClose={onClose}
        severity={severity}
        variant="filled"
        sx={{
          width: "100%",
          minWidth: 280,
          fontWeight: 500,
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
  });

  const showSnackbar = useCallback(
    (message: string, severity: SnackbarSeverity = "info") => {
      setSnackbar({ open: true, message, severity });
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
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </SnackbarContext.Provider>
  );
}
