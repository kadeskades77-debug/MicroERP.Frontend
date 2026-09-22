import {
  Avatar,
  Box,
  Button,
  Chip,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import {
  PageError,
  PageHeader,
  PageLoading,
  SectionCard,
  StatusBadge,
  DetailRow,
} from "../../../components";
import { useDepartment } from "../hooks/useDepartment";
import { AssignManagerDialog } from "../components/AssignManagerDialog";
import { TransferManagerDialog } from "../components/TransferManagerDialog";
import { AssignDepartmentWorkScheduleDialog } from "../components/AssignDepartmentWorkScheduleDialog";
import { getLocalizedName } from "../types/department.types";
import { useState } from "react";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function DepartmentDetailPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const departmentId = Number(id);

  const { data, isLoading, isError, error } = useDepartment(departmentId);
  const { currentUser } = useAuthStore();

  const [assignManagerOpen, setAssignManagerOpen] = useState(false);
  const [transferManagerOpen, setTransferManagerOpen] = useState(false);
  const [assignScheduleOpen, setAssignScheduleOpen] = useState(false);

  const department = data?.data;

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.department.update,
  );
  const canAssignManager = hasPermission(
    currentUser?.permissions,
    permissions.department.assignManager,
  );
  const canTransferManager = hasPermission(
    currentUser?.permissions,
    permissions.department.transferManager,
  );

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !department) {
    return <PageError message={error?.message ?? t("department.loadError")} />;
  }

  return (
    <Box sx={{ maxWidth: 1000 }}>
      <PageHeader
        title={getLocalizedName(department, language)}
        subtitle={department.code}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("department.title"), to: "/admin/departments" },
          { label: getLocalizedName(department, language) },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => navigate("/admin/departments")}
              sx={{ borderColor: "divider", color: "text.secondary" }}
            >
              {t("department.back")}
            </Button>
            {canUpdate && (
              <Button
                variant="contained"
                onClick={() =>
                  navigate(`/admin/departments/${department.id}/edit`)
                }
              >
                {t("department.edit")}
              </Button>
            )}
            {canAssignManager && !department.hasManager && (
              <Button
                variant="outlined"
                onClick={() => setAssignManagerOpen(true)}
              >
                {t("department.assignManager")}
              </Button>
            )}
            {canTransferManager && department.hasManager && (
              <Button
                variant="outlined"
                onClick={() => setTransferManagerOpen(true)}
              >
                {t("department.transferManager")}
              </Button>
            )}
            {canUpdate && department.employeeCount > 0 && (
              <Button
                variant="outlined"
                onClick={() => setAssignScheduleOpen(true)}
              >
                {t("department.assignWorkSchedule")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: { xs: "flex-start", sm: "center" },
            flexDirection: { xs: "column", sm: "row" },
            gap: 3,
            mb: 3,
          }}
        >
          <Avatar
            sx={{
              width: 72,
              height: 72,
              fontSize: "1.5rem",
              fontWeight: 700,
              bgcolor: "primary.light",
              color: "primary.dark",
              flexShrink: 0,
            }}
          >
            {department.nameEn
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                mb: 0.5,
                flexWrap: "wrap",
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {getLocalizedName(department, language)}
              </Typography>
              <StatusBadge
                label={
                  department.isActive
                    ? t("department.active")
                    : t("department.inactive")
                }
                variant={department.isActive ? "active" : "default"}
              />
            </Box>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {department.code}
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("department.code")} value={department.code} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("department.nameEn")}
              value={department.nameEn}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("department.nameAr")}
              value={department.nameAr}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("department.status")}
              value={
                department.isActive
                  ? t("department.active")
                  : t("department.inactive")
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("department.employeeCount")}
              value={String(department.employeeCount)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("department.manager")}
              value={department.managerName ?? `— ${t("department.noManager")}`}
            />
          </Grid>
        </Grid>
      </SectionCard>

      {department.employeeCount > 0 && (
        <SectionCard title={t("department.employees")} sx={{ mb: 3 }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t("department.employeeCount")}</TableCell>
                  <TableCell>{t("department.manager")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <Chip
                      label={`${department.employeeCount} ${t("department.employees")}`}
                      size="small"
                      color="primary"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    {department.managerName ? (
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Avatar
                          sx={{
                            width: 28,
                            height: 28,
                            fontSize: "0.7rem",
                            fontWeight: 600,
                            bgcolor: "primary.light",
                            color: "primary.dark",
                          }}
                        >
                          {getInitials(department.managerName)}
                        </Avatar>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {department.managerName}
                        </Typography>
                      </Box>
                    ) : (
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        — {t("department.noManager")}
                      </Typography>
                    )}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </SectionCard>
      )}

      {department.employeeCount > 0 && (
        <SectionCard sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {t("employee.workSchedule")}
            </Typography>
            {canUpdate && (
              <Button
                size="small"
                variant="outlined"
                onClick={() => setAssignScheduleOpen(true)}
              >
                {t("employee.changeWorkSchedule")}
              </Button>
            )}
          </Box>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {t("department.workScheduleDescription")}
          </Typography>
        </SectionCard>
      )}

      {assignScheduleOpen && (
        <AssignDepartmentWorkScheduleDialog
          open={assignScheduleOpen}
          departmentId={department.id}
          departmentName={getLocalizedName(department, language)}
          onClose={() => setAssignScheduleOpen(false)}
        />
      )}

      {assignManagerOpen && (
        <AssignManagerDialog
          open={assignManagerOpen}
          departmentId={department.id}
          departmentName={getLocalizedName(department, language)}
          onClose={() => setAssignManagerOpen(false)}
        />
      )}

      {transferManagerOpen && department.hasManager && department.managerEmployeeId && (
        <TransferManagerDialog
          open={transferManagerOpen}
          managerEmployeeId={department.managerEmployeeId}
          managerName={department.managerName ?? ""}
          currentDepartmentId={department.id}
          currentDepartmentName={getLocalizedName(department, language)}
          onClose={() => setTransferManagerOpen(false)}
        />
      )}
    </Box>
  );
}
