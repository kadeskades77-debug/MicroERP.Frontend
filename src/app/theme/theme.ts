import { createTheme, type Theme } from "@mui/material/styles";

type ThemeMode = "light" | "dark";
type Direction = "ltr" | "rtl";

export const THEME_COLORS = {
  primary: {
    main: "#4F46E5",
    light: "#EEF2FF",
    dark: "#3730A3",
    contrastText: "#ffffff",
  },
  success: { main: "#16A34A" },
  warning: { main: "#F59E0B" },
  error: { main: "#DC2626" },
  info: { main: "#0EA5E9" },
  light: {
    background: "#F8FAFC",
    surface: "#F1F5F9",
    paper: "#ffffff",
    text: "#0F172A",
    textSecondary: "#64748B",
    border: "#E2E8F0",
    tableHeader: "#F8FAFC",
  },
  dark: {
    background: "#0B1120",
    surface: "#111827",
    paper: "#172033",
    elevated: "#263244",
    text: "#F8FAFC",
    textSecondary: "#94A3B8",
    border: "#1E293B",
    tableHeader: "#0B1120",
  },
} as const;

export function createAppTheme(
  direction: Direction,
  mode: ThemeMode = "light",
) {
  const isLight = mode === "light";
  const colors = isLight ? THEME_COLORS.light : THEME_COLORS.dark;

  return createTheme({
    direction,
    palette: {
      mode,
      primary: THEME_COLORS.primary,
      secondary: { main: "#455a64" },
      success: THEME_COLORS.success,
      warning: THEME_COLORS.warning,
      error: THEME_COLORS.error,
      info: THEME_COLORS.info,
      ...(isLight
        ? {
            background: {
              default: colors.background,
              paper: colors.paper,
            },
          }
        : {
            background: {
              default: colors.background,
              paper: colors.paper,
            },
          }),
    },
    typography: {
      fontFamily: [
        "Inter",
        "-apple-system",
        "BlinkMacSystemFont",
        "Segoe UI",
        "Arial",
        "sans-serif",
      ].join(","),
      fontSize: 14,
      h1: { fontWeight: 700, letterSpacing: "-0.025em" },
      h2: { fontWeight: 700, letterSpacing: "-0.025em" },
      h3: { fontWeight: 700, letterSpacing: "-0.02em" },
      h4: { fontWeight: 700, letterSpacing: "-0.02em", fontSize: "1.5rem" },
      h5: { fontWeight: 600, letterSpacing: "-0.01em" },
      h6: { fontWeight: 600, fontSize: "1rem" },
      subtitle1: { fontWeight: 500 },
      subtitle2: { fontWeight: 500, fontSize: "0.8125rem" },
      body1: { fontSize: "0.875rem", lineHeight: 1.6 },
      body2: { fontSize: "0.8125rem", color: colors.textSecondary },
      caption: { fontSize: "0.75rem", color: colors.textSecondary },
      overline: {
        fontSize: "0.6875rem",
        fontWeight: 600,
        letterSpacing: "0.08em",
        textTransform: "uppercase" as const,
      },
      button: { fontWeight: 600 },
    },
    shape: { borderRadius: 8 },
    spacing: 8,
    shadows: [
      "none",
      isLight ? "0 1px 2px 0 rgba(0,0,0,0.05)" : "0 1px 2px 0 rgba(0,0,0,0.3)",
      isLight ? "0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px -1px rgba(0,0,0,0.1)" : "0 1px 3px 0 rgba(0,0,0,0.4), 0 1px 2px -1px rgba(0,0,0,0.3)",
      isLight ? "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)" : "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      isLight ? "0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)" : "0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)",
      isLight ? "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)" : "0 10px 15px -3px rgba(0,0,0,0.5), 0 4px 6px -4px rgba(0,0,0,0.4)",
      isLight ? "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)" : "0 10px 15px -3px rgba(0,0,0,0.5), 0 4px 6px -4px rgba(0,0,0,0.4)",
      isLight ? "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)" : "0 10px 15px -3px rgba(0,0,0,0.5), 0 4px 6px -4px rgba(0,0,0,0.4)",
      isLight ? "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)" : "0 20px 25px -5px rgba(0,0,0,0.5), 0 8px 10px -6px rgba(0,0,0,0.4)",
      isLight ? "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)" : "0 20px 25px -5px rgba(0,0,0,0.5), 0 8px 10px -6px rgba(0,0,0,0.4)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
      isLight ? "0 25px 50px -12px rgba(0,0,0,0.25)" : "0 25px 50px -12px rgba(0,0,0,0.5)",
    ] as Theme["shadows"],
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          "*": {
            boxSizing: "border-box",
          },
          body: {
            backgroundColor: colors.background,
          },
          "::-webkit-scrollbar": {
            width: 6,
            height: 6,
          },
          "::-webkit-scrollbar-track": {
            background: "transparent",
          },
          "::-webkit-scrollbar-thumb": {
            background: isLight ? "#CBD5E1" : "#334155",
            borderRadius: 3,
            "&:hover": {
              background: isLight ? "#94A3B8" : "#475569",
            },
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
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            border: `1px solid ${colors.border}`,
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
            fontWeight: 600,
            borderRadius: 8,
            padding: "8px 16px",
            fontSize: "0.875rem",
            boxShadow: "none",
            "&:hover": {
              boxShadow: "none",
            },
          },
          contained: {
            "&:hover": {
              boxShadow: isLight
                ? "0 4px 6px -1px rgba(79, 70, 229, 0.3)"
                : "0 4px 6px -1px rgba(99, 102, 241, 0.3)",
            },
          },
          outlined: {
            borderColor: colors.border,
            "&:hover": {
              borderColor: isLight ? "#CBD5E1" : "#475569",
              backgroundColor: isLight ? "rgba(0,0,0,0.02)" : "rgba(255,255,255,0.05)",
            },
          },
          sizeSmall: {
            padding: "4px 10px",
            fontSize: "0.8125rem",
          },
        },
        defaultProps: {
          disableElevation: true,
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            padding: 8,
          },
          sizeSmall: {
            padding: 6,
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 500,
            borderRadius: 6,
            fontSize: "0.75rem",
            height: 24,
          },
          sizeSmall: {
            height: 20,
            fontSize: "0.6875rem",
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-root": {
              borderRadius: 8,
              fontSize: "0.875rem",
              "& fieldset": {
                borderColor: colors.border,
              },
              "&:hover fieldset": {
                borderColor: isLight ? "#CBD5E1" : "#475569",
              },
            },
          },
        },
        defaultProps: {
          size: "small",
        },
      },
      MuiSelect: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontSize: "0.875rem",
          },
        },
      },
      MuiFormControl: {
        styleOverrides: {
          root: {
            "& .MuiInputLabel-root": {
              fontSize: "0.875rem",
            },
          },
        },
      },
      MuiTable: {
        styleOverrides: {
          root: {
            fontSize: "0.875rem",
          },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            "& .MuiTableCell-root": {
              fontWeight: 600,
              fontSize: "0.6875rem",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              color: colors.textSecondary,
              borderBottom: `1px solid ${colors.border}`,
              backgroundColor: isLight ? "#F8FAFC" : "#0B1120",
              padding: "10px 16px",
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            padding: "12px 16px",
            borderColor: colors.border,
            fontSize: "0.875rem",
          },
        },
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
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 12,
            border: `1px solid ${colors.border}`,
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            fontWeight: 600,
            fontSize: "1.0625rem",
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
            gap: 8,
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            borderRadius: 10,
            border: `1px solid ${colors.border}`,
            boxShadow: isLight
              ? "0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)"
              : "0 10px 15px -3px rgba(0,0,0,0.5), 0 4px 6px -4px rgba(0,0,0,0.4)",
            marginTop: 4,
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            fontSize: "0.875rem",
            padding: "8px 14px",
            borderRadius: 6,
            marginInline: 4,
            width: "calc(100% - 8px)",
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            fontSize: "0.75rem",
            fontWeight: 500,
            borderRadius: 6,
            padding: "6px 10px",
            backgroundColor: isLight ? "#0F172A" : "#E2E8F0",
            color: isLight ? "#F8FAFC" : "#0F172A",
          },
          arrow: {
            color: isLight ? "#0F172A" : "#E2E8F0",
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            borderRadius: 4,
            backgroundColor: isLight ? "#E2E8F0" : "#1E293B",
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontSize: "0.875rem",
          },
        },
      },
    },
  });
}
