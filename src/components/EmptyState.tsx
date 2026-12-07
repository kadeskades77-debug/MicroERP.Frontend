import { Box, Typography } from "@mui/material";

import { radius, typeScale } from "../app/theme/tokens";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  /**
   * Element used for the title. Defaults to `h2` so the title is exposed as a
   * heading that directly follows the page `h1` instead of a paragraph; pass a
   * different level when the empty state is nested under another heading.
   */
  titleComponent?: React.ElementType;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  titleComponent = "h2",
  description,
  action,
}: EmptyStateProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        py: { xs: 6, md: 8 },
        px: { xs: 2, md: 3 },
        textAlign: "center",
      }}
    >
      {icon && (
        <Box
          aria-hidden="true"
          sx={{
            mb: 2,
            width: 64,
            height: 64,
            borderRadius: `${radius.pill}px`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "action.hover",
            color: "text.secondary",
            fontSize: "2rem",
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
      )}

      <Typography
        variant="h6"
        component={titleComponent}
        sx={{
          fontWeight: typeScale.cardTitle.fontWeight,
          color: "text.primary",
          mb: 0.5,
          fontSize: typeScale.cardTitle.fontSize,
        }}
      >
        {title}
      </Typography>

      {description && (
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            maxWidth: 420,
            mb: 2,
          }}
        >
          {description}
        </Typography>
      )}

      {action && <Box sx={{ mt: 1 }}>{action}</Box>}
    </Box>
  );
}
