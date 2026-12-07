import Language from "@mui/icons-material/Language";
import { Box, Button, Container, Divider, Tooltip, Typography } from "@mui/material";
import { Link as RouterLink, Outlet } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import { useAppSettings } from "../../../app/providers/AppSettingsContext";
import { componentTokens, semantic, typeScale } from "../../../app/theme/tokens";

export function PublicCareersLayout() {
  const { t, language } = useTranslation();
  const { setLanguage } = useAppSettings();

  const handleToggleLanguage = () => {
    setLanguage(language === "en" ? "ar" : "en");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "background.default",
      }}
    >
      <Box
        component="header"
        sx={{
          backgroundColor: "background.paper",
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 2,
              py: 2,
            }}
          >
            <Box
              component={RouterLink}
              to="/careers"
              aria-label={t("publicCareers.list.title")}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                textDecoration: "none",
                color: "text.primary",
                minWidth: 0,
              }}
            >
              <Box
                aria-hidden="true"
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 2,
                  backgroundImage: (theme) =>
                    // 6C-B: gradient starts at the raw brand primary so the
                    // white "M" keeps 6.29:1 at the light end (lifted start
                    // = 2.54:1); `primary.dark` end is unchanged.
                    `linear-gradient(135deg, ${semantic.brand.primary} 0%, ${theme.palette.primary.dark} 100%)`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "primary.contrastText",
                  fontWeight: 700,
                  fontSize: "1.125rem",
                  lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                M
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: typeScale.cardTitle.fontSize,
                    lineHeight: 1.2,
                  }}
                >
                  {t("publicCareers.layout.brand")}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", display: "block" }}
                >
                  {t("publicCareers.layout.careers")}
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                flexShrink: 0,
              }}
            >
              <Button
                component={RouterLink}
                to="/careers/track"
                variant="text"
                size="small"
                sx={{
                  textTransform: "none",
                  color: "text.secondary",
                  fontWeight: componentTokens.badge.fontWeight,
                  fontSize: "0.8125rem",
                  minWidth: 0,
                  px: 1.25,
                }}
              >
                {t("publicCareers.track.navLink")}
              </Button>

              <Tooltip
                title={
                  language === "en"
                    ? t("common.arabic")
                    : t("common.english")
                }
              >
                <Button
                  onClick={handleToggleLanguage}
                  variant="outlined"
                  size="small"
                  startIcon={<Language fontSize="small" />}
                  sx={{
                    textTransform: "none",
                    color: "text.secondary",
                    borderColor: "divider",
                    minWidth: 0,
                    px: 1.25,
                    fontWeight: 600,
                    fontSize: "0.8125rem",
                    flexShrink: 0,
                  }}
                >
                  {language === "ar" ? "عربي" : "EN"}
                </Button>
              </Tooltip>
            </Box>
          </Box>
        </Container>
        <Divider />
      </Box>

      <Box
        component="main"
        id="main-content"
        sx={{
          flexGrow: 1,
          py: { xs: 3, md: 4 },
        }}
      >
        <Container maxWidth="lg">
          <Outlet />
        </Container>
      </Box>

      <Box
        component="footer"
        sx={{
          borderTop: 1,
          borderColor: "divider",
          backgroundColor: "background.paper",
          py: 2.5,
        }}
      >
        <Container maxWidth="lg">
          <Typography
            variant="caption"
            sx={{
              color: "text.secondary",
              fontWeight: componentTokens.badge.fontWeight,
            }}
          >
            {t("publicCareers.layout.brand")} — {t("publicCareers.layout.careers")}
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
