import DarkMode from "@mui/icons-material/DarkMode";
import History from "@mui/icons-material/History";
import LightMode from "@mui/icons-material/LightMode";
import {
  Box,
  Button,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Link as RouterLink,
  NavLink,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import { useAppSettings } from "../../../app/providers/AppSettingsContext";
import {
  radius,
  targetSizes,
  typeScale,
} from "../../../app/theme/tokens";
import { authStore } from "../../auth/store/authStore";

// Independent portal shell for the SuperAdmin area. It deliberately does
// not reuse the admin Sidebar/TopBar/CommandPalette so the portal routes
// as its own surface (standalone-layout precedent: PublicCareersLayout).
export function SuperAdminLayout() {
  const { t, language } = useTranslation();
  const { setLanguage, themeMode, toggleTheme } = useAppSettings();
  const navigate = useNavigate();

  // Mirrors the TopBar logout sequence exactly.
  const handleLogout = () => {
    authStore.logout();
    navigate("/login", { replace: true });
  };

  const handleToggleLanguage = () => {
    setLanguage(language === "en" ? "ar" : "en");
  };

  const themeActionLabel =
    themeMode === "light"
      ? t("common.darkMode")
      : t("common.lightMode");

  const languageActionLabel =
    language === "en" ? t("common.arabic") : t("common.english");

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
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
            px: { xs: 2, sm: 3, md: 4, xl: 5 },
            py: 1.5,
          }}
        >
          <Box
            component={RouterLink}
            to="/superadmin"
            aria-label={t("superadmin.portalTitle")}
            sx={{
              display: "flex",
              alignItems: "center",
              minWidth: 0,
              textDecoration: "none",
              color: "text.primary",
            }}
          >
            <Typography
              sx={{
                fontWeight: typeScale.cardTitle.fontWeight,
                fontSize: typeScale.cardTitle.fontSize,
                lineHeight: 1.2,
              }}
            >
              {t("superadmin.portalTitle")}
            </Typography>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          <Tooltip title={languageActionLabel} arrow>
            <Button
              onClick={handleToggleLanguage}
              size="small"
              aria-label={languageActionLabel}
              sx={{
                textTransform: "none",
                color: "text.secondary",
                minWidth: "auto",
                minHeight: targetSizes.touch,
                px: 1.5,
                fontWeight: typeScale.body.fontWeight,
                fontSize: typeScale.body.fontSize,
              }}
            >
              {language === "ar" ? "عربي" : "EN"}
            </Button>
          </Tooltip>

          <Tooltip title={themeActionLabel} arrow>
            <IconButton
              onClick={toggleTheme}
              aria-label={themeActionLabel}
              sx={{
                width: targetSizes.touch,
                height: targetSizes.touch,
                color: "text.secondary",
              }}
            >
              {themeMode === "light" ? <DarkMode /> : <LightMode />}
            </IconButton>
          </Tooltip>

          <Button
            onClick={handleLogout}
            size="small"
            color="error"
            sx={{
              textTransform: "none",
              minHeight: targetSizes.touch,
              fontWeight: typeScale.body.fontWeight,
              fontSize: typeScale.body.fontSize,
            }}
          >
            {t("common.logout")}
          </Button>
        </Box>

        <Box
          component="nav"
          aria-label={t("shell.navigationMenu")}
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 0.5,
            px: { xs: 2, sm: 3, md: 4, xl: 5 },
            pb: 1,
            "& .sa-nav-link": {
              display: "inline-flex",
              alignItems: "center",
              minHeight: targetSizes.touch,
              px: 1.5,
              borderRadius: `${radius.navActive}px`,
              color: "text.secondary",
              textDecoration: "none",
              fontSize: typeScale.body.fontSize,
              fontWeight: typeScale.body.fontWeight,
              "&:hover": {
                backgroundColor: "action.hover",
                color: "text.primary",
              },
              "&.active": {
                backgroundColor: "action.selected",
                color: "primary.main",
                fontWeight: typeScale.cardTitle.fontWeight,
              },
            },
          }}
        >
          <NavLink
            to="/superadmin"
            end
            className={({ isActive }) =>
              isActive
                ? "sa-nav-link active"
                : "sa-nav-link"
            }
          >
            {t("superadmin.dashboard")}
          </NavLink>

          <Box
            role="group"
            aria-label={t("superadmin.systemOperations")}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 0.5,
            }}
          >
            <Typography
              component="span"
              sx={{
                px: 1.5,
                color: "text.secondary",
                fontSize: typeScale.label.fontSize,
                fontWeight: typeScale.label.fontWeight,
              }}
            >
              {t("superadmin.systemOperations")}
            </Typography>
            <NavLink
              to="/superadmin/attendance-seeder"
              className={({ isActive }) =>
                isActive
                  ? "sa-nav-link active"
                  : "sa-nav-link"
              }
            >
              {t("superadmin.attendanceSeeder")}
            </NavLink>
            <NavLink
              to="/superadmin/audit-history"
              className={({ isActive }) =>
                isActive
                  ? "sa-nav-link active"
                  : "sa-nav-link"
              }
            >
              <History
                fontSize="small"
                sx={{ marginInlineEnd: 0.5 }}
              />
              {t("superadmin.auditHistory.title")}
            </NavLink>
          </Box>

          <Box
            role="group"
            aria-label={t("superadmin.accessControl")}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 0.5,
            }}
          >
            <Typography
              component="span"
              sx={{
                px: 1.5,
                color: "text.secondary",
                fontSize: typeScale.label.fontSize,
                fontWeight: typeScale.label.fontWeight,
              }}
            >
              {t("superadmin.accessControl")}
            </Typography>
            <NavLink
              to="/superadmin/promotion"
              className={({ isActive }) =>
                isActive
                  ? "sa-nav-link active"
                  : "sa-nav-link"
              }
            >
              {t("superadmin.promotion.title")}
            </NavLink>
          </Box>
        </Box>
      </Box>

      <Box
        component="main"
        id="main-content"
        tabIndex={-1}
        sx={{
          flexGrow: 1,
          // Horizontal padding only: pages (and the guard's denied view)
          // own their vertical rhythm via `PageShell padding="page"`.
          px: { xs: 2, sm: 3, md: 4, xl: 5 },
          backgroundColor: "background.default",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}
