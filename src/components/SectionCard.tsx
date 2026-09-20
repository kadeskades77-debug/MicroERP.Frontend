import {
  Box,
  Card,
  Divider,
  Typography,
} from "@mui/material";

interface SectionCardProps {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  noPadding?: boolean;
  sx?: object;
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  noPadding = false,
  sx,
}: SectionCardProps) {
  return (
    <Card
      elevation={0}
      sx={{
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
        overflow: "hidden",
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
              px: 3,
              py: 2,
            }}
          >
            <Box>
              {title && (
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.9375rem",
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
            {action && <Box>{action}</Box>}
          </Box>
          <Divider sx={{ borderColor: "divider" }} />
        </>
      )}
      <Box sx={{ p: noPadding ? 0 : 3 }}>{children}</Box>
    </Card>
  );
}
