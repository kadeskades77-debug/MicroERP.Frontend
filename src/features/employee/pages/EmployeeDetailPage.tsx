import MoreVert from "@mui/icons-material/MoreVert";
import {
  Box,
  Button,
  Grid,
  IconButton,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { isAxiosError } from "axios";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { formatNumber, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  ConfirmDialog,
  DetailRow,
  EmptyState,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
  StatusBadge,
} from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { ActivityTimeline } from "../../audit/components/ActivityTimeline";
import { useAuthStore } from "../../auth/store/authStore";
import { EmployeeBankAccountSection } from "../../employee-bank-accounts/pages/EmployeeBankAccountSection";
import { EmployeeDocumentsSection } from "../../employee-documents/pages/EmployeeDocumentsSection";
import { useWorkSchedules } from "../../work-schedule/hooks/useWorkSchedules";
import { AssignPositionDialog } from "../components/AssignPositionDialog";
import { AssignWorkScheduleDialog } from "../components/AssignWorkScheduleDialog";
import { ChangeEmployeeStatusDialog } from "../components/ChangeEmployeeStatusDialog";
import { EmployeeLeaveSection } from "../components/EmployeeLeaveSection";
import { EmployeeProfilePhoto } from "../components/EmployeeProfilePhoto";
import { TransferEmployeeDialog } from "../components/TransferEmployeeDialog";
import { UpdateSalaryDialog } from "../components/UpdateSalaryDialog";
import { useDeletedEmployees } from "../hooks/useDeletedEmployees";
import { useEmployee } from "../hooks/useEmployee";
import { usePositionLookup } from "../hooks/usePositionLookup";
import { useRestoreEmployee } from "../hooks/useRestoreEmployee";
import { getLocalizedName } from "../types/employee.types";
import {
  getEmployeeStatusLabel,
  getEmployeeStatusVariant,
} from "../utils/employeeStatus";

type EmployeeActionDialog =
  | "status"
  | "transfer"
  | "salary"
  | "workSchedule"
  | "position"
  | null;

function isEmployeeNotFound(error: unknown): boolean {
  if (!isAxiosError(error)) return false;
  if (error.response?.status === 404) return true;

  const data = error.response?.data;
  if (!data || typeof data !== "object") return false;

  const message = (data as { message?: unknown }).message;
  return (
    typeof message === "string" && /not\s+found/i.test(message)
  );
}

export function EmployeeDetailPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const employeeId = Number(id);
  const { currentUser } = useAuthStore();
  const { showError, showSuccess } = useSnackbar();

  const { data, isLoading, isError, error } =
    useEmployee(employeeId);

  const employee = data?.data;

  const invalidId =
    !Number.isInteger(employeeId) || employeeId <= 0;
  const notFoundError = isError && isEmployeeNotFound(error);

  const { data: deletedData, isLoading: deletedLoading } =
    useDeletedEmployees({ enabled: notFoundError });

  const { data: workSchedules = [] } = useWorkSchedules();

  const { data: positionLookupData } = usePositionLookup();
  const positionLookup = positionLookupData?.data ?? [];

  const positionId = employee?.positionId ?? null;
  const workScheduleId = employee?.workScheduleId ?? null;

  const resolvedPosition =
    positionId != null
      ? positionLookup.find(
          (position) => Number(position.value) === positionId,
        )
      : undefined;

  const positionName =
    employee?.positionName ??
    (resolvedPosition ? getLocalizedName(resolvedPosition, language) || null : null);

  const workScheduleName =
    employee?.workScheduleName ??
    (workScheduleId != null
      ? workSchedules.find((schedule) => schedule.id === workScheduleId)
          ?.name ?? null
      : null);

  const restoreEmployee = useRestoreEmployee();

  const [activeDialog, setActiveDialog] =
    useState<EmployeeActionDialog>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(
    null,
  );
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employee.update,
  );

  const canTransfer = hasPermission(
    currentUser?.permissions,
    permissions.employee.transferDepartment,
  );

  const canUpdateSalary = hasPermission(
    currentUser?.permissions,
    permissions.employee.updateSalary,
  );

  const canViewSalaryComponents = hasPermission(
    currentUser?.permissions,
    permissions.payroll.view,
  );

  const canRestore = hasPermission(
    currentUser?.permissions,
    permissions.employee.delete,
  );

  const canViewAudit = hasPermission(
    currentUser?.permissions,
    permissions.audit.view,
  );

  const hasMoreActions =
    canUpdate ||
    canTransfer ||
    canUpdateSalary ||
    canViewSalaryComponents;

  const deletedEmployees = deletedData?.data ?? [];
  const deletedEmployee = deletedEmployees.find(
    (emp) => emp.id === employeeId,
  );

  function handleRestoreConfirm() {
    restoreEmployee.mutate(employeeId, {
      onSuccess: () => {
        setRestoreDialogOpen(false);
        showSuccess(t("employee.restoreSuccess"));
      },
      onError: (mutationError) => {
        setRestoreDialogOpen(false);
        showError(
          getApiErrorMessage(mutationError, t("employee.restoreError")),
        );
      },
    });
  }

  if (invalidId) {
    return (
      <PageShell width="detail">
        <PageHeader
          title={t("employee.notFoundTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("employee.title"), to: "/employees" },
            { label: t("employee.notFoundTitle") },
          ]}
        />
        <SectionCard>
          <EmptyState
            title={t("employee.notFoundTitle")}
            description={t("employee.notFoundDescription")}
            action={
              <Button
                variant="contained"
                onClick={() => navigate("/employees")}
              >
                {t("employee.back")}
              </Button>
            }
          />
        </SectionCard>
      </PageShell>
    );
  }

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError && !notFoundError) {
    return (
      <PageError message={error?.message ?? t("employee.loadError")} />
    );
  }

  if (notFoundError) {
    if (deletedLoading) {
      return <PageLoading />;
    }

    if (deletedEmployee) {
      return (
        <PageShell width="detail">
          <PageHeader
            title={t("employee.deletedStateTitle")}
            breadcrumbs={[
              { label: t("common.home"), to: "/dashboard" },
              { label: t("employee.title"), to: "/employees" },
              { label: t("employee.deletedStateTitle") },
            ]}
            actions={
              canRestore && (
                <Button
                  variant="outlined"
                  onClick={() => navigate("/employees/deleted")}
                  sx={{ color: "text.secondary" }}
                >
                  {t("employee.viewDeletedEmployees")}
                </Button>
              )
            }
          />
          <SectionCard>
            <EmptyState
              title={t("employee.deletedStateTitle")}
              description={t("employee.deletedStateDescription")}
              action={
                canRestore && (
                  <Button
                    variant="contained"
                    color="success"
                    onClick={() => setRestoreDialogOpen(true)}
                  >
                    {t("employee.restore")}
                  </Button>
                )
              }
            />
          </SectionCard>

          <ConfirmDialog
            open={restoreDialogOpen}
            title={t("employee.restore")}
            message={t("employee.confirmRestore")}
            itemName={deletedEmployee.fullName}
            confirmLabel={t("employee.restore")}
            confirmColor="success"
            loading={restoreEmployee.isPending}
            onConfirm={handleRestoreConfirm}
            onCancel={() => setRestoreDialogOpen(false)}
          />
        </PageShell>
      );
    }

    return (
      <PageShell width="detail">
        <PageHeader
          title={t("employee.notFoundTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("employee.title"), to: "/employees" },
            { label: t("employee.notFoundTitle") },
          ]}
        />
        <SectionCard>
          <EmptyState
            title={t("employee.notFoundTitle")}
            description={t("employee.notFoundDescription")}
            action={
              <Button
                variant="contained"
                onClick={() => navigate("/employees")}
              >
                {t("employee.back")}
              </Button>
            }
          />
        </SectionCard>
      </PageShell>
    );
  }

  if (!employee) {
    return (
      <PageError message={t("employee.loadError")} />
    );
  }

  return (
    <PageShell width="detail">
      <PageHeader
        title={employee.fullName}
        subtitle={`@${employee.userName}`}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("employee.title"), to: "/employees" },
          { label: employee.fullName },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => navigate("/employees")}
              sx={{ color: "text.secondary" }}
            >
              {t("employee.back")}
            </Button>
            {canUpdate && (
              <Button
                variant="contained"
                onClick={() =>
                  navigate(`/employees/${employee.id}/edit`)
                }
              >
                {t("employee.edit")}
              </Button>
            )}
            {hasMoreActions && (
              <>
                <IconButton
                  size="small"
                  aria-label={t("employee.moreActions")}
                  onClick={(e) => setMenuAnchor(e.currentTarget)}
                  sx={{
                    border: 1,
                    borderColor: "divider",
                    color: "text.secondary",
                  }}
                >
                  <MoreVert fontSize="small" />
                </IconButton>
                <Menu
                  anchorEl={menuAnchor}
                  open={Boolean(menuAnchor)}
                  onClose={() => setMenuAnchor(null)}
                >
                  {canUpdate && (
                    <MenuItem
                      onClick={() => {
                        setMenuAnchor(null);
                        setActiveDialog("status");
                      }}
                    >
                      {t("employee.changeStatus")}
                    </MenuItem>
                  )}
                  {canTransfer && (
                    <MenuItem
                      onClick={() => {
                        setMenuAnchor(null);
                        setActiveDialog("transfer");
                      }}
                    >
                      {t("employee.transferToDepartment")}
                    </MenuItem>
                  )}
                  {canUpdateSalary && (
                    <MenuItem
                      onClick={() => {
                        setMenuAnchor(null);
                        setActiveDialog("salary");
                      }}
                    >
                      {t("employee.changeSalary")}
                    </MenuItem>
                  )}
                  {canViewSalaryComponents && (
                    <MenuItem
                      onClick={() => {
                        setMenuAnchor(null);
                        navigate(
                          `/payroll/employee-salary-components/${employee.id}`,
                        );
                      }}
                    >
                      {t("employeeSalaryComponent.title")}
                    </MenuItem>
                  )}
                  {canUpdate && (
                    <MenuItem
                      onClick={() => {
                        setMenuAnchor(null);
                        setActiveDialog("workSchedule");
                      }}
                    >
                      {t("employee.assignWorkSchedule")}
                    </MenuItem>
                  )}
                  {canUpdate && (
                    <MenuItem
                      onClick={() => {
                        setMenuAnchor(null);
                        setActiveDialog("position");
                      }}
                    >
                      {t("employee.assignPosition")}
                    </MenuItem>
                  )}
                </Menu>
              </>
            )}
          </>
        }
      />

      <SectionCard sx={{ mb: 3 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 3,
            mb: 3,
            flexWrap: "wrap",
          }}
        >
          <EmployeeProfilePhoto
            employeeId={employeeId}
            employeeName={employee.fullName}
          />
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
                {employee.fullName}
              </Typography>
              <StatusBadge
                label={getEmployeeStatusLabel(employee.status, t)}
                variant={getEmployeeStatusVariant(employee.status)}
              />
            </Box>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {employee.email ?? "—"} · {employee.phone}
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("employee.departmentName")}
              value={employee.departmentName}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("employee.departmentCode")}
              value={employee.departmentCode}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("employee.positionName")}
              value={positionName ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("employee.positionCode")}
              value={employee.positionCode ?? "—"}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("employee.currentWorkSchedule")}
              value={
                workScheduleName ??
                (employee.workScheduleId
                  ? "—"
                  : t("employee.noWorkSchedule"))
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("employee.salary")}
              value={formatNumber(employee.salary)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("employee.status")}
              value={getEmployeeStatusLabel(employee.status, t)}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <Box sx={{ mb: 3 }}>
        <EmployeeDocumentsSection employeeId={employeeId} />
      </Box>

      <Box sx={{ mb: 3 }}>
        <EmployeeBankAccountSection employeeId={employeeId} />
      </Box>

      <Box sx={{ mb: 3 }}>
        <EmployeeLeaveSection employeeId={employeeId} />
      </Box>

      <ActivityTimeline
        employeeId={employeeId}
        canViewAudit={canViewAudit}
      />

      {activeDialog === "status" && (
        <ChangeEmployeeStatusDialog
          open
          employeeId={employee.id}
          employeeName={employee.fullName}
          currentStatus={employee.status}
          onClose={() => setActiveDialog(null)}
        />
      )}

      {activeDialog === "transfer" && (
        <TransferEmployeeDialog
          open
          employeeId={employee.id}
          employeeName={employee.fullName}
          onClose={() => setActiveDialog(null)}
        />
      )}

      {activeDialog === "salary" && (
        <UpdateSalaryDialog
          open
          employeeId={employee.id}
          employeeName={employee.fullName}
          currentSalary={employee.salary}
          onClose={() => setActiveDialog(null)}
        />
      )}

      {activeDialog === "workSchedule" && (
        <AssignWorkScheduleDialog
          open
          employeeId={employee.id}
          employeeName={employee.fullName}
          currentScheduleId={employee.workScheduleId}
          currentScheduleName={workScheduleName}
          workSchedules={workSchedules}
          onClose={() => setActiveDialog(null)}
        />
      )}

      {activeDialog === "position" && (
        <AssignPositionDialog
          open
          employeeId={employee.id}
          employeeName={employee.fullName}
          currentPositionId={employee.positionId}
          currentPositionName={positionName}
          onClose={() => setActiveDialog(null)}
        />
      )}
    </PageShell>
  );
}
