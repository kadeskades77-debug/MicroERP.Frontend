import {
  Box,
  Card,
  Divider,
  Typography,
} from "@mui/material";
import { useId } from "react";

import {
  componentTokens,
  spacingScale,
  typeScale,
} from "../app/theme/tokens";

interface SectionCardProps {
  title?: string;
  titleComponent?: React.ElementType;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  noPadding?: boolean;
  sx?: object;
}

export function SectionCard({
  title,
  titleComponent = "h6",
  subtitle,
  action,
  children,
  noPadding = false,
  sx,
}: SectionCardProps) {
  const titleId = useId();

  return (
    <Card
      elevation={0}
      // Named grouping (not a landmark) so the visible title is programmatically
      // tied to everything it heads without adding one region per card.
      role={title ? "group" : undefined}
      aria-labelledby={title ? titleId : undefined}
      sx={{
        border: 1,
        borderColor: "divider",
        // px string: numeric `sx` borderRadius is multiplied by
        // theme.shape.borderRadius (8), which would render 96px.
        borderRadius: `${componentTokens.card.radius}px`,
        ...sx,
      }}
    >
      {(title || action) && (
        <>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 2,
              px: `${spacingScale.xl}px`,
              py: `${spacingScale.lg}px`,
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              {title && (
                <Typography
                  id={titleId}
                  variant="h6"
                  component={titleComponent}
                  sx={{
                    fontWeight: typeScale.cardTitle.fontWeight,
                    fontSize: typeScale.cardTitle.fontSize,
                  }}
                >
                  {title}
                </Typography>
              )}
              {subtitle && (
                <Typography
                  variant="body2"
                  sx={{
                    color: "text.secondary",
                    fontSize: "0.8125rem",
                    mt: 0.25,
                  }}
                >
                  {subtitle}
                </Typography>
              )}
            </Box>
            {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
          </Box>
          <Divider sx={{ borderColor: "divider" }} />
        </>
      )}
      <Box sx={{ p: noPadding ? 0 : `${spacingScale.xl}px` }}>{children}</Box>
    </Card>
  );
}
