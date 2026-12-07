import { Box, Button } from "@mui/material";
import { Link as RouterLink, Outlet, useNavigate } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import { spacingScale } from "../../../app/theme/tokens";
import { AccessDenied, PageHeader, PageLoading } from "../../../components";
import { authStore } from "../../auth/store/authStore";
import { useIsSuperAdminOrGroupMember } from "../hooks/useIsSuperAdminOrGroupMember";

// Mirrors `PageShell`'s `padding="page"` so the denied view lines up with
// the portal's pages (the portal `<main>` supplies only horizontal padding).
const pagePaddingSx = {
  pt: {
    xs: `${spacingScale.lg}px`,
    sm: `${spacingScale.xl}px`,
    md: `${spacingScale.xxl}px`,
  },
  pb: {
    xs: `${spacingScale.lg}px`,
    sm: `${spacingScale.xl}px`,
    md: `${spacingScale.xxl}px`,
  },
  px: {
    xs: `${spacingScale.xs}px`,
    md: `${spacingScale.sm}px`,
  },
};

export function RequireSuperAdmin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { hasAccess, isLoading } = useIsSuperAdminOrGroupMember();

  function handleLogout() {
    authStore.logout();
    navigate("/login", { replace: true });
  }

  if (isLoading) {
    return <PageLoading />;
  }

  if (!hasAccess) {
    return (
      <Box sx={{ maxWidth: 1400, ...pagePaddingSx }}>
        <PageHeader
          title={t("superadmin.accessDeniedTitle")}
          subtitle={t("superadmin.accessDeniedDescription")}
        />
        <AccessDenied
          action={
            <Box
              sx={{
                display: "flex",
                gap: 1,
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              <Button
                component={RouterLink}
                to="/dashboard"
                variant="outlined"
                size="small"
              >
                {t("superadmin.backToDashboard")}
              </Button>
              <Button
                onClick={handleLogout}
                variant="text"
                size="small"
                color="error"
              >
                {t("common.logout")}
              </Button>
            </Box>
          }
        />
      </Box>
    );
  }

  return <Outlet />;
}
