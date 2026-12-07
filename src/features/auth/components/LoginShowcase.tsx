import AccessTime from "@mui/icons-material/AccessTime";
import Inventory from "@mui/icons-material/Inventory";
import Payments from "@mui/icons-material/Payments";
import People from "@mui/icons-material/People";
import Work from "@mui/icons-material/Work";
import { Box, Chip, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";

import { useTranslation } from "../../../app/i18n";
import { semantic } from "../../../app/theme/tokens";

const CHART_BARS = [34, 56, 42, 68, 50, 80, 62, 94];

const KPI_TILES = [
  { icon: People, color: "info.main" },
  { icon: Payments, color: "success.main" },
  { icon: Inventory, color: "warning.main" },
] as const;

const MODULE_CHIPS = [
  { key: "navigation.employees", icon: People },
  { key: "navigation.attendance", icon: AccessTime },
  { key: "navigation.payroll", icon: Payments },
  { key: "navSections.recruitment", icon: Work },
] as const;

export function LoginShowcase() {
  const theme = useTheme();
  const { t } = useTranslation();

  const white = theme.palette.common.white;
  const black = theme.palette.common.black;

  return (
    <Box
      sx={{
        flex: 1.25,
        minWidth: 0,
        display: { xs: "none", md: "flex" },
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
        px: { md: 5, lg: 8 },
        py: { md: 5, lg: 7 },
        backgroundColor: theme.palette.primary.dark,
        backgroundImage: [
          // 6C-B: raw brand primary for the highlight so the white header
          // text keeps 7.27:1 in dark — the lifted main drops it to 3.57:1.
          `radial-gradient(75% 60% at 18% 0%, ${alpha(
            semantic.brand.primary,
            0.75,
          )} 0%, transparent 62%)`,
          `radial-gradient(70% 60% at 88% 100%, ${alpha(
            black,
            0.55,
          )} 0%, transparent 65%)`,
          `linear-gradient(170deg, ${alpha(black, 0.12)} 0%, ${alpha(
            black,
            0.42,
          )} 100%)`,
          `repeating-linear-gradient(0deg, ${alpha(
            white,
            0.045,
          )} 0px, ${alpha(white, 0.045)} 1px, transparent 1px, transparent 44px)`,
          `repeating-linear-gradient(90deg, ${alpha(
            white,
            0.045,
          )} 0px, ${alpha(white, 0.045)} 1px, transparent 1px, transparent 44px)`,
        ].join(", "),
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2,
            bgcolor: alpha(white, 0.12),
            border: `1px solid ${alpha(white, 0.22)}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: white,
            fontWeight: 700,
            fontSize: "1.25rem",
            lineHeight: 1,
          }}
        >
          M
        </Box>
        <Typography
          sx={{
            color: white,
            fontWeight: 700,
            fontSize: "1.125rem",
            letterSpacing: "-0.01em",
          }}
        >
          {t("common.appName")}
        </Typography>
      </Box>

      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          minWidth: 0,
          py: { md: 4, lg: 5 },
        }}
      >
        <Box
          aria-hidden="true"
          sx={{
            position: "absolute",
            width: 480,
            height: 480,
            borderRadius: "50%",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            background: `radial-gradient(circle, ${alpha(
              theme.palette.primary.light,
              0.28,
            )} 0%, transparent 70%)`,
            pointerEvents: "none",
          }}
        />

        <Box
          aria-hidden="true"
          sx={{
            position: "relative",
            width: "100%",
            maxWidth: 420,
            borderRadius: 3,
            border: `1px solid ${alpha(white, 0.14)}`,
            bgcolor: alpha(white, 0.06),
            boxShadow: `0 24px 48px -24px ${alpha(black, 0.65)}`,
            p: 2.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <Box
              sx={{
                width: 12,
                height: 12,
                borderRadius: "4px",
                bgcolor: alpha(white, 0.3),
              }}
            />
            <Box
              sx={{
                width: "34%",
                height: 8,
                borderRadius: 4,
                bgcolor: alpha(white, 0.18),
              }}
            />
            <Box sx={{ flex: 1 }} />
            <Box
              sx={{
                width: 40,
                height: 12,
                borderRadius: 6,
                bgcolor: alpha(theme.palette.info.main, 0.55),
              }}
            />
          </Box>

          <Box sx={{ height: 1, bgcolor: alpha(white, 0.1), mb: 2 }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 1.25,
              mb: 2,
            }}
          >
            {KPI_TILES.map(({ icon: Icon, color }, index) => (
              <Box
                key={index}
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha(white, 0.1)}`,
                  bgcolor: alpha(white, 0.05),
                  p: 1.25,
                }}
              >
                <Icon sx={{ fontSize: 18, color }} />
                <Box
                  sx={{
                    mt: 1.25,
                    height: 6,
                    borderRadius: 3,
                    width: "75%",
                    bgcolor: alpha(white, 0.28),
                  }}
                />
                <Box
                  sx={{
                    mt: 0.75,
                    height: 6,
                    borderRadius: 3,
                    width: "50%",
                    bgcolor: alpha(white, 0.16),
                  }}
                />
              </Box>
            ))}
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "flex-end",
              gap: 1,
              height: 128,
            }}
          >
            {CHART_BARS.map((height, index) => (
              <Box
                key={index}
                sx={{
                  flex: 1,
                  height: `${height}%`,
                  borderRadius: "4px 4px 2px 2px",
                  bgcolor:
                    index >= CHART_BARS.length - 2
                      ? theme.palette.info.main
                      : alpha(white, 0.22),
                }}
              />
            ))}
          </Box>
        </Box>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {MODULE_CHIPS.map(({ key, icon: Icon }) => (
          <Chip
            key={key}
            icon={<Icon sx={{ fontSize: 14 }} />}
            label={t(key)}
            variant="outlined"
            size="small"
            sx={{
              height: 28,
              fontWeight: 500,
              fontSize: "0.75rem",
              color: alpha(white, 0.9),
              borderColor: alpha(white, 0.22),
              backgroundColor: alpha(white, 0.07),
              "& .MuiChip-icon": { color: alpha(white, 0.75) },
            }}
          />
        ))}
      </Box>
    </Box>
  );
}
