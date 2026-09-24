import { Box } from "@mui/material";
import type { ReactNode } from "react";

interface RecruitmentActionContainerProps {
  children: ReactNode;
}

/**
 * Aligns page header actions to the inline-end edge in both LTR and RTL.
 * Pair with `PageHeader`'s `actions` slot when a page has multiple actions.
 */
export function RecruitmentActionContainer({
  children,
}: RecruitmentActionContainerProps) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        flexWrap: "wrap",
        marginInlineStart: "auto",
      }}
    >
      {children}
    </Box>
  );
}
