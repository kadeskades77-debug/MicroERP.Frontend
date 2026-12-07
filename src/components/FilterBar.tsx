import { Box } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import type { ReactNode } from "react";

interface FilterBarProps {
  /** Filter controls, rendered in toolbar order. */
  children: ReactNode;
  /** Optional toolbar actions (e.g. clear / apply), aligned to the toolbar end. */
  actions?: ReactNode;
  /**
   * Accessible name for the filter group. When provided, the toolbar is
   * exposed as a named `group`; when omitted, no grouping role is applied.
   */
  label?: string;
  sx?: SxProps<Theme>;
}

export function FilterBar({ children, actions, label, sx }: FilterBarProps) {
  const containerSx: SxProps<Theme> = [
    {
      display: "flex",
      gap: 1.5,
      p: 2.5,
      borderBottom: 1,
      borderColor: "divider",
      flexWrap: "wrap",
    },
    ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
  ];

  return (
    <Box
      sx={containerSx}
      role={label ? "group" : undefined}
      aria-label={label}
    >
      {children}
      {actions ? (
        <Box
          sx={{
            display: "flex",
            gap: 1,
            alignItems: "center",
            flexWrap: "wrap",
            marginInlineStart: { xs: 0, sm: "auto" },
          }}
        >
          {actions}
        </Box>
      ) : null}
    </Box>
  );
}
