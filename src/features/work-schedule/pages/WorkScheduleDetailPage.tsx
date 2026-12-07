import { useState } from "react";

import {
  Button,
  Chip,
  Grid,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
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
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { useAuthStore } from "../../auth/store/authStore";
import { AssignWorkScheduleDialog } from "../../employee/components/AssignWorkScheduleDialog";
import { EmployeeStatus } from "../../employee/types/employee.types";
import { useDeleteWorkSchedule } from "../hooks/useDeleteWorkSchedule";
import { useEmployeesByWorkSchedule } from "../hooks/useEmployeesByWorkSchedule";
import { useUnassignWorkSchedule } from "../hooks/useUnassignWorkSchedule";
import { useWorkSchedule } from "../hooks/useWorkSchedule";
import { useWorkSchedules } from "../hooks/useWorkSchedules";

export function WorkScheduleDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();

  const scheduleId = Number(id);

  const { data: schedule, isLoading, isError, error } = useWorkSchedule(scheduleId);
  const deleteMutation = useDeleteWorkSchedule();
  const unassignMutation = useUnassignWorkSchedule();
  const { data: assignedEmployees } = useEmployeesByWorkSchedule(scheduleId);
  const { data: workSchedules = [] } = useWorkSchedules();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [unassignDialogOpen, setUnassignDialogOpen] = useState(false);
  const [employeeToUnassign, setEmployeeToUnassign] = useState<{
    id: number;
    fullName: string;
  } | null>(null);
  const [employeeToEdit, setEmployeeToEdit] = useState<{
    id: number;
    fullName: string;
  } | null>(null);

  const canEdit = hasPermission(
    currentUser?.permissions,
    permissions.workSchedule.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.workSchedule.delete,
  );
  const canUpdateEmployee = hasPermission(
    currentUser?.permissions,
    permissions.employee.update,
  );

  function handleDelete() {
    if (!schedule) return;
    deleteMutation.mutate(schedule.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("workSchedule.deleteSuccess"));
          setDeleteDialogOpen(false);
          void navigate("/work-schedules");
        } else {
          showError(result.message || t("workSchedule.deleteError"));
        }
      },
      onError: () => showError(t("workSchedule.deleteError")),
    });
  }

  function handleUnassignClick(emp: { id: number; fullName: string }) {
    setEmployeeToUnassign(emp);
    setUnassignDialogOpen(true);
  }

  function handleUnassignConfirm() {
    if (!employeeToUnassign) return;
    unassignMutation.mutate(employeeToUnassign.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("workSchedule.unassignSuccess"));
          setUnassignDialogOpen(false);
          setEmployeeToUnassign(null);
        } else {
          showError(result.message || t("workSchedule.unassignError"));
        }
      },
      onError: () => {
        showError(t("workSchedule.unassignError"));
      },
    });
  }

  if (isLoading) return <PageLoading />;
  if (isError || !schedule)
    return (
      <PageError message={error?.message ?? t("workSchedule.loadError")} />
    );

  const hasSecondShift =
    schedule.secondShiftStart !== null && schedule.secondShiftEnd !== null;

  return (
    <PageShell width="detail">
      <PageHeader
        title={t("workSchedule.detailTitle")}
        subtitle={schedule.name}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("workSchedule.title"), to: "/work-schedules" },
          { label: `#${schedule.id}` },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => void navigate("/work-schedules")}
              sx={{ color: "text.secondary" }}
            >
              {t("common.cancel")}
            </Button>
            {canEdit && (
              <Button
                variant="contained"
                onClick={() =>
                  void navigate(`/work-schedules/${schedule.id}/edit`)
                }
              >
                {t("workSchedule.edit")}
              </Button>
            )}
            {canDelete && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => setDeleteDialogOpen(true)}
              >
                {t("workSchedule.delete")}
              </Button>
            )}
          </>
        }
      />

      <SectionCard title={t("workSchedule.generalSection")} sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("workSchedule.nameLabel")} value={schedule.name} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("workSchedule.default")}
              value={
                schedule.isDefault ? (
                  <Chip
                    label={t("workSchedule.default")}
                    size="small"
                    color="primary"
                    variant="filled"
                    sx={{ fontWeight: 500 }}
                  />
                ) : (
                  <Chip
                    label={t("workSchedule.nonDefault")}
                    size="small"
                    variant="outlined"
                  />
                )
              }
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard title={t("workSchedule.firstShiftSection")} sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("workSchedule.startTime")}
              value={schedule.firstShiftStart}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("workSchedule.endTime")}
              value={schedule.firstShiftEnd}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard title={t("workSchedule.secondShiftSection")} sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("workSchedule.startTime")}
              value={
                hasSecondShift ? (
                  schedule.secondShiftStart
                ) : (
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", fontStyle: "italic" }}
                  >
                    {t("workSchedule.notConfigured")}
                  </Typography>
                )
              }
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("workSchedule.endTime")}
              value={
                hasSecondShift ? (
                  schedule.secondShiftEnd
                ) : (
                  <Typography
                    variant="body2"
                    sx={{ color: "text.secondary", fontStyle: "italic" }}
                  >
                    {t("workSchedule.notConfigured")}
                  </Typography>
                )
              }
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("workSchedule.attendanceRulesSection")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <DetailRow
              label={t("workSchedule.lateGraceLabel")}
              value={`${schedule.lateGraceMinutes} ${t("workSchedule.minutes")}`}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <DetailRow
              label={t("workSchedule.earlyLeaveGraceLabel")}
              value={`${schedule.earlyLeaveGraceMinutes} ${t("workSchedule.minutes")}`}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <DetailRow
              label={t("workSchedule.minimumWorkLabel")}
              value={`${schedule.minimumWorkMinutes} ${t("workSchedule.minutes")}`}
            />
          </Grid>
        </Grid>
      </SectionCard>

      {/* Assigned Employees Section */}
      <SectionCard title={t("workSchedule.assignedEmployees")} sx={{ mb: 3 }}>
        {assignedEmployees && assignedEmployees.length > 0 ? (
          <TableRegion label={t("workSchedule.assignedEmployees")}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t("workSchedule.employeeName")}</TableCell>
                  <TableCell>{t("workSchedule.department")}</TableCell>
                  <TableCell>{t("workSchedule.status")}</TableCell>
                  {canUpdateEmployee && (
                    <TableCell align="right">{t("common.actions")}</TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {assignedEmployees.map((emp) => (
                  <TableRow
                    key={emp.id}
                    hover
                    sx={{ cursor: canUpdateEmployee ? "pointer" : "default" }}
                    {...(canUpdateEmployee
                      ? rowKeyboardProps(() =>
                          setEmployeeToEdit({
                            id: emp.id,
                            fullName: emp.fullName,
                          }),
                        )
                      : {})}
                    onClick={
                      canUpdateEmployee
                        ? () =>
                            setEmployeeToEdit({
                              id: emp.id,
                              fullName: emp.fullName,
                            })
                        : undefined
                    }
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {emp.fullName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {emp.departmentName}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={emp.status === EmployeeStatus.Active ? t("workSchedule.active") : t("workSchedule.inactive")}
                        variant={emp.status === EmployeeStatus.Active ? "active" : "default"}
                      />
                    </TableCell>
                    {canUpdateEmployee && (
                      <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                        <Tooltip title={t("workSchedule.unassign")}>
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleUnassignClick({ id: emp.id, fullName: emp.fullName })}
                            aria-label={t("workSchedule.unassign")}
                          >
                            ✕
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        ) : (
          <EmptyState
            title={t("workSchedule.noAssignedEmployees")}
            description={t("workSchedule.noAssignedEmployeesDescription")}
          />
        )}
      </SectionCard>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("workSchedule.deleteTitle")}
        message={t("workSchedule.deleteConfirm")}
        itemName={schedule.name}
        confirmLabel={t("workSchedule.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteDialogOpen(false)}
      />

      <ConfirmDialog
        open={unassignDialogOpen}
        title={t("workSchedule.unassignTitle")}
        message={t("workSchedule.unassignConfirm")}
        itemName={employeeToUnassign?.fullName}
        confirmLabel={t("workSchedule.unassign")}
        confirmColor="error"
        loading={unassignMutation.isPending}
        onConfirm={handleUnassignConfirm}
        onCancel={() => {
          setUnassignDialogOpen(false);
          setEmployeeToUnassign(null);
        }}
      />

      {employeeToEdit && (
        <AssignWorkScheduleDialog
          open
          employeeId={employeeToEdit.id}
          employeeName={employeeToEdit.fullName}
          currentScheduleId={schedule.id}
          currentScheduleName={schedule.name}
          workSchedules={workSchedules}
          onClose={() => setEmployeeToEdit(null)}
        />
      )}
    </PageShell>
  );
}
