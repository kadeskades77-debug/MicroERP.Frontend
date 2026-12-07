import { Box, Card, CardContent, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";

import { radius, typeScale } from "../app/theme/tokens";

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
  lightColor: string;
  subtitle?: string;
  /**
   * Opt-in wrapping for longer explanatory subtitles. Default (false)
   * keeps the single-line ellipsis behaviour used by short scope labels.
   */
  subtitleWrap?: boolean;
  /**
   * Opt-in wrapping for longer labels (e.g. Arabic KPI labels). Default
   * (false) keeps the single-line ellipsis behaviour.
   */
  labelWrap?: boolean;
  sx?: SxProps<Theme>;
}

export function StatCard({
  icon,
  label,
  value,
  color,
  lightColor,
  subtitle,
  subtitleWrap,
  labelWrap,
  sx,
}: StatCardProps) {
  const cardSx = {
    border: 1,
    borderColor: "divider",
    borderRadius: `${radius.card}px`,
    height: "100%",
  };

  // MUI types do not allow nesting a full SxProps (which may itself be an
  // array) inside another sx array, so flatten the caller's array branch
  // at the top level where SxProps legally accepts arrays.
  const composedSx: SxProps<Theme> = sx
    ? Array.isArray(sx)
      ? [cardSx, ...sx]
      : [cardSx, sx]
    : cardSx;

  return (
    <Card elevation={0} sx={composedSx}>
      <CardContent sx={{ p: { xs: 1.5, sm: 2 }, "&:last-child": { pb: { xs: 1.5, sm: 2 } } }}>
        <Box
          role="group"
          aria-label={label}
          sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: `${radius.card}px`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: lightColor,
              color,
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h4"
              component="div"
              sx={{
                fontWeight: typeScale.kpi.fontWeight,
                lineHeight: 1.2,
                fontSize: typeScale.kpi.fontSize,
                fontVariantNumeric: "tabular-nums",
                overflowWrap: "anywhere",
              }}
            >
              {value}
            </Typography>
            <Typography
              variant="body2"
              title={label}
              sx={{
                color: "text.secondary",
                fontSize: { xs: typeScale.badge.fontSize, sm: typeScale.label.fontSize },
                fontWeight: typeScale.label.fontWeight,
                lineHeight: 1.4,
                ...(labelWrap
                  ? { overflowWrap: "anywhere" }
                  : {
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }),
              }}
            >
              {label}
            </Typography>
            {subtitle && (
              <Typography
                variant="caption"
                sx={{
                  display: "block",
                  color: "text.secondary",
                  fontSize: { xs: typeScale.badge.fontSize, sm: typeScale.caption.fontSize },
                  fontWeight: typeScale.caption.fontWeight,
                  lineHeight: 1.4,
                  ...(subtitleWrap
                    ? { overflowWrap: "anywhere" }
                    : {
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }),
                }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
