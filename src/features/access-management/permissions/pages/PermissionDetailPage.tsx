import {
  Box,
  Button,
  Chip,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  PageError,
  PageHeader,
  PageLoading,
  SectionCard,
} from "../../../../components";
import { usePermission } from "../hooks/usePermission";

export function PermissionDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { permissionId } = useParams<{ permissionId: string }>();
  const numericId = Number(permissionId);

  const { data, isLoading, isError, error } = usePermission(numericId);

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.rolePermission.permissionUpdate,
  );

  const permission = data?.data;

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !permission) {
    return (
      <PageError message={error?.message ?? t("permissions.loadError")} />
    );
  }

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={permission.name}
        subtitle={permission.description ?? undefined}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("permissions.title"), to: "/admin/permissions" },
          { label: permission.name },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => navigate("/admin/permissions")}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("employee.back")}
            </Button>
            {canUpdate && (
              <Button
                variant="contained"
                onClick={() =>
                  navigate(`/admin/permissions/${permissionId}/edit`)
                }
              >
                {t("employee.edit")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            {permission.name}
          </Typography>
        </Box>

        <Box
          sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 2 }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", fontWeight: 500 }}
            >
              {t("permissions.keyLabel")}:
            </Typography>
            <Chip
              label={permission.key}
              size="small"
              variant="outlined"
              sx={{ fontWeight: 500 }}
            />
          </Box>
          {permission.description && (
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {permission.description}
            </Typography>
          )}
        </Box>
      </SectionCard>
    </Box>
  );
}
