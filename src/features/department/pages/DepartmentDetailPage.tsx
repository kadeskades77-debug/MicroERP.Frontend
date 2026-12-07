import {
  Avatar,
  Box,
  Button,
  Chip,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  hasPermission,
  permissions,
  useHasPermission,
} from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import {
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
  StatusBadge,
  DetailRow,
  TableRegion,
} from "../../../components";
import { EmployeeAvatar } from "../../employee/components/EmployeeAvatar";
import { useEmployees } from "../../employee/hooks/useEmployees";
import {
  getEmployeeStatusLabel,
  getEmployeeStatusVariant,
} from "../../employee/utils/employeeStatus";
import { useDepartment } from "../hooks/useDepartment";
import { AssignManagerDialog } from "../components/AssignManagerDialog";
import { TransferManagerDialog } from "../components/TransferManagerDialog";
import { AssignDepartmentWorkScheduleDialog } from "../components/AssignDepartmentWorkScheduleDialog";
import {
  getLocalizedName,
  type DepartmentDetailDto,
} from "../types/department.types";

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
    <PageShell width="detail">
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
              sx={{ color: "text.secondary" }}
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
              <Typography
                variant="h5"
                sx={{ fontWeight: 700, overflowWrap: "anywhere" }}
              >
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
        <DepartmentEmployeesSection department={department} />
      )}

      {department.employeeCount > 0 && (
        <SectionCard
          title={t("employee.workSchedule")}
          action={
            canUpdate ? (
              <Button
                size="small"
                variant="outlined"
                onClick={() => setAssignScheduleOpen(true)}
              >
                {t("employee.changeWorkSchedule")}
              </Button>
            ) : undefined
          }
          sx={{ mb: 3 }}
        >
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
    </PageShell>
  );
}

function DepartmentEmployeesSection({
  department,
}: {
  department: DepartmentDetailDto;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const canViewEmployees = useHasPermission(permissions.employee.view);

  const { data, isLoading, isError, error } = useEmployees({
    search: department.nameEn,
    searchBy: "Department",
  });

  if (!canViewEmployees) {
    return null;
  }

  const employees = (data?.data ?? []).filter(
    (emp) => emp.departmentCode === department.code,
  );

  return (
    <SectionCard title={t("department.employees")} sx={{ mb: 3 }}>
      {isLoading && <LoadingSkeleton rows={4} columns={3} />}

      {isError && (
        <Box sx={{ py: 2 }}>
          <PageError message={error?.message ?? t("department.loadError")} />
        </Box>
      )}

      {!isLoading && !isError && employees.length === 0 && (
        <EmptyState title={t("employee.noEmployees")} />
      )}

      {!isLoading && !isError && employees.length > 0 && (
        <TableRegion label={t("department.employees")}>
          <Table size="small" sx={{ minWidth: { xs: 400, sm: 560 } }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: { xs: "auto", md: "50%" } }}>
                  {t("employee.fullName")}
                </TableCell>
                {!isMobile && (
                  <TableCell sx={{ width: "30%" }}>
                    {t("employee.positionName")}
                  </TableCell>
                )}
                <TableCell sx={{ width: { xs: 110, md: 140 } }}>
                  {t("employee.status")}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {employees.map((emp) => (
                <TableRow key={emp.id} hover>
                  <TableCell>
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
                    >
                      <EmployeeAvatar
                        employeeId={emp.id}
                        fullName={emp.fullName}
                      />
                      <Box sx={{ minWidth: 0 }}>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            flexWrap: "wrap",
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, lineHeight: 1.3 }}
                          >
                            {emp.fullName}
                          </Typography>
                          {emp.id === department.managerEmployeeId && (
                            <Chip
                              label={t("department.manager")}
                              size="small"
                              color="primary"
                              variant="outlined"
                            />
                          )}
                        </Box>
                        <Typography
                          variant="caption"
                          sx={{
                            color: "text.secondary",
                            fontSize: "0.75rem",
                          }}
                        >
                          {emp.userName}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>

                  {!isMobile && (
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary" }}
                      >
                        {emp.positionName ?? "—"}
                      </Typography>
                    </TableCell>
                  )}

                  <TableCell>
                    <StatusBadge
                      label={getEmployeeStatusLabel(emp.status, t)}
                      variant={getEmployeeStatusVariant(emp.status)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableRegion>
      )}
    </SectionCard>
  );
}
