import {
  Avatar,
  Box,
  Button,
  Grid,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  DetailRow,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { EmployeeAvatar } from "../../employee/components/EmployeeAvatar";
import { useEmployees } from "../../employee/hooks/useEmployees";
import { useDeletePosition } from "../hooks/useDeletePosition";
import { usePosition } from "../hooks/usePosition";
import { usePositionEmployees } from "../hooks/usePositionEmployees";
import { useRemovePosition } from "../../employee/hooks/useRemovePosition";
import { AssignEmployeeToPositionDialog } from "../components/AssignEmployeeToPositionDialog";
import {
  getAssignmentTypeLabel,
  getLocalizedName,
  type EmployeePositionListDto,
} from "../types/position.types";
import { employeeKeys } from "../../employee/query-keys";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { positionKeys } from "../query-keys";

export function PositionDetailPage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();
  const queryClient = useQueryClient();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { id } = useParams<{ id: string }>();
  const positionId = Number(id);

  const { data, isLoading, isError, error } = usePosition(positionId);
  const positionEmployeesQuery = usePositionEmployees(positionId);
  const fallbackEmployeesQuery = useEmployees(undefined, {
    enabled: positionEmployeesQuery.isError,
  });
  const { currentUser } = useAuthStore();
  const deletePosition = useDeletePosition();
  const removePosition = useRemovePosition();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
  const [employeeToRemove, setEmployeeToRemove] = useState<{
    employeeId: number;
    employeeName: string;
  } | null>(null);

  const position = data?.data;

  const canViewEmployees = hasPermission(
    currentUser?.permissions,
    permissions.employee.view,
  );

  const usingEmployeeFallback =
    positionEmployeesQuery.isError && canViewEmployees;

  const employees: EmployeePositionListDto[] = usingEmployeeFallback
    ? (fallbackEmployeesQuery.data?.data ?? [])
        .filter((emp) => emp.positionId === positionId)
        .map((emp) => ({
          employeeId: emp.id,
          employeeName: emp.fullName,
          positionId,
          positionName: emp.positionName ?? "",
          departmentName: emp.departmentName,
        }))
    : (positionEmployeesQuery.data?.data ?? []);

  const employeesLoading = usingEmployeeFallback
    ? fallbackEmployeesQuery.isPending
    : positionEmployeesQuery.isLoading;

  const employeesError = usingEmployeeFallback
    ? fallbackEmployeesQuery.isError
    : positionEmployeesQuery.isError;

  const assignedEmployeeIds = employees.map((e) => e.employeeId);
  const positionNameDisplay = position
    ? getLocalizedName(position, language)
    : "";

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employee.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.employee.delete,
  );

  function handleDeleteConfirm() {
    if (!position) return;

    deletePosition.mutate(position.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("position.deleteSuccess"));
          navigate("/positions");
        } else {
          showError(result.message || t("position.deleteError"));
        }
        setDeleteDialogOpen(false);
      },
      onError: () => {
        showError(t("position.deleteError"));
        setDeleteDialogOpen(false);
      },
    });
  }

  function handleRemoveClick(employeeId: number, employeeName: string) {
    setEmployeeToRemove({ employeeId, employeeName });
    setRemoveDialogOpen(true);
  }

  function handleRemoveConfirm() {
    if (!employeeToRemove || !position) return;

    removePosition.mutate(
      { positionId: position.id, employeeId: employeeToRemove.employeeId },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("position.removeEmployeeSuccess"));
            void queryClient.invalidateQueries({
              queryKey: positionKeys.employees(position.id),
            });
            void queryClient.invalidateQueries({
              queryKey: positionKeys.detail(position.id),
            });
            void queryClient.invalidateQueries({
              queryKey: employeeKeys.all,
            });
          } else {
            showError(result.message || t("position.removeEmployeeError"));
          }
          setRemoveDialogOpen(false);
          setEmployeeToRemove(null);
        },
        onError: () => {
          showError(t("position.removeEmployeeError"));
          setRemoveDialogOpen(false);
          setEmployeeToRemove(null);
        },
      },
    );
  }

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !position) {
    return (
    <PageError message={getApiErrorMessage(error, t("position.loadError"))} />
  );
  }

  return (
    <PageShell width="detail">
      <PageHeader
        title={getLocalizedName(position, language)}
        subtitle={position.code}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("position.title"), to: "/positions" },
          { label: getLocalizedName(position, language) },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              onClick={() => navigate("/positions")}
              sx={{ color: "text.secondary" }}
            >
              {t("position.back")}
            </Button>
            {canUpdate && (
              <Button
                variant="contained"
                onClick={() => navigate(`/positions/${position.id}/edit`)}
              >
                {t("position.edit")}
              </Button>
            )}
            {canDelete && (
              <Button
                variant="outlined"
                color="error"
                onClick={() => setDeleteDialogOpen(true)}
              >
                {t("position.delete")}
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
            {position.nameEn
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
                {getLocalizedName(position, language)}
              </Typography>
              <StatusBadge
                label={
                  position.isActive
                    ? t("position.active")
                    : t("position.inactive")
                }
                variant={position.isActive ? "active" : "default"}
              />
            </Box>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {position.code}
            </Typography>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow label={t("position.code")} value={position.code} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("position.nameEn")}
              value={position.nameEn}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("position.nameAr")}
              value={position.nameAr}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("position.assignmentType")}
              value={getAssignmentTypeLabel(position.assignmentType, t)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <DetailRow
              label={t("position.status")}
              value={
                position.isActive
                  ? t("position.active")
                  : t("position.inactive")
              }
            />
          </Grid>
          {position.description && (
            <Grid size={12}>
              <DetailRow
                label={t("position.description")}
                value={position.description}
              />
            </Grid>
          )}
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("position.assignedEmployees")}
        subtitle={`${employees.length} ${t("position.assignedEmployeesCount")}`}
        action={
          canUpdate ? (
            <Button
              variant="contained"
              size="small"
              onClick={() => setAssignDialogOpen(true)}
              startIcon={
                <Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>
              }
            >
              {t("position.assignEmployee")}
            </Button>
          ) : undefined
        }
        sx={{ mb: 3 }}
      >
        {employeesLoading && (
          <LoadingSkeleton rows={4} columns={isMobile ? 3 : 5} />
        )}

        {!employeesLoading && employeesError && (
          <PageError message={t("position.loadEmployeesError")} />
        )}

        {!employeesLoading && !employeesError && employees.length === 0 && (
          <EmptyState
            title={t("position.noAssignedEmployees")}
            description={t("position.noAssignedEmployeesDescription")}
            action={
              canUpdate ? (
                <Button
                  variant="contained"
                  onClick={() => setAssignDialogOpen(true)}
                >
                  {t("position.assignEmployee")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!employeesLoading && !employeesError && employees.length > 0 && (
          <TableRegion label={t("position.assignedEmployees")}>
            <Table
              size={isMobile ? "small" : "medium"}
              sx={{ minWidth: { xs: 500, sm: 600 } }}
            >
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: { xs: "auto", md: "30%" } }}>
                    {t("position.employeeName")}
                  </TableCell>
                  <TableCell sx={{ width: { xs: "20%", md: "15%" } }}>
                    {t("position.employeeId")}
                  </TableCell>
                  {!isMobile && (
                    <TableCell sx={{ width: "25%" }}>
                      {t("position.positionColumn")}
                    </TableCell>
                  )}
                  {!isMobile && (
                    <TableCell sx={{ width: "20%" }}>
                      {t("position.departmentColumn")}
                    </TableCell>
                  )}
                  <TableCell
                    sx={{ width: { xs: 100, md: 120 }, textAlign: "end" }}
                  >
                    {t("position.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {employees.map((emp) => (
                  <TableRow key={emp.employeeId} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <EmployeeAvatar
                          employeeId={emp.employeeId}
                          fullName={emp.employeeName}
                        />
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 500 }}
                          >
                            {emp.employeeName}
                          </Typography>
                          {isMobile && (
                            <Typography
                              variant="caption"
                              sx={{
                                display: "block",
                                color: "text.secondary",
                                fontSize: "0.75rem",
                              }}
                            >
                              {emp.departmentName || "—"}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {emp.employeeId}
                      </Typography>
                    </TableCell>
                    {!isMobile && (
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {emp.positionName || positionNameDisplay}
                        </Typography>
                      </TableCell>
                    )}
                    {!isMobile && (
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {emp.departmentName || "—"}
                        </Typography>
                      </TableCell>
                    )}
                    <TableCell sx={{ textAlign: "end" }}>
                      {canUpdate && (
                        <Tooltip title={t("position.removeEmployee")}>
                          <IconButton
                            size="small"
                            onClick={() =>
                              handleRemoveClick(
                                emp.employeeId,
                                emp.employeeName,
                              )
                            }
                            aria-label={t("position.removeEmployee")}
                            sx={{ color: "error.main" }}
                          >
                            🗑
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </SectionCard>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("position.deleteTitle")}
        message={t("position.deleteMessage")}
        itemName={getLocalizedName(position, language)}
        confirmLabel={t("position.delete")}
        confirmColor="error"
        loading={deletePosition.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteDialogOpen(false)}
      />

      {assignDialogOpen && (
        <AssignEmployeeToPositionDialog
          open={assignDialogOpen}
          positionId={position.id}
          positionName={getLocalizedName(position, language)}
          assignedEmployeeIds={assignedEmployeeIds}
          onClose={() => setAssignDialogOpen(false)}
        />
      )}

      <ConfirmDialog
        open={removeDialogOpen}
        title={t("position.removeEmployeeTitle")}
        message={t("position.confirmRemoveEmployee")}
        itemName={employeeToRemove?.employeeName}
        confirmLabel={t("position.removeEmployee")}
        confirmColor="error"
        loading={removePosition.isPending}
        onConfirm={handleRemoveConfirm}
        onCancel={() => {
          setRemoveDialogOpen(false);
          setEmployeeToRemove(null);
        }}
      />
    </PageShell>
  );
}
