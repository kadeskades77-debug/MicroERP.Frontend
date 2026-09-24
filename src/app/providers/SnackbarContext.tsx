import { createContext, useContext } from "react";

type SnackbarSeverity = "success" | "error" | "warning" | "info";

export interface SnackbarContextValue {
  showSnackbar: (
    message: string,
    severity?: SnackbarSeverity,
  ) => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
}

export const SnackbarContext =
  createContext<SnackbarContextValue | null>(null);

export function useSnackbar(): SnackbarContextValue {
  const context = useContext(SnackbarContext);

  if (!context) {
    throw new Error(
      "useSnackbar must be used within a SnackbarProvider",
    );
  }

  return context;
}
