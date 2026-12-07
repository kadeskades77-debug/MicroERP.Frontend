import Add from "@mui/icons-material/Add";
import {
  Box,
  Button,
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
import { useState } from "react";
import { useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
  TableRegion,
} from "../../../components";
import { useAttendanceDevice } from "../hooks/useAttendanceDevices";
import {
  useEmployeesByDevice,
  useDeleteEmployeeAttendanceDevice,
} from "../hooks/useEmployeeAttendanceDevices";
import { AddEmployeeToDeviceDialog } from "../components/AddEmployeeToDeviceDialog";
import { EditDeviceEmployeeIdDialog } from "../components/EditDeviceEmployeeIdDialog";
import type { EmployeeAttendanceDeviceDto } from "../types/attendance.types";

export function AttendanceDeviceEmployeesPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { id } = useParams<{ id: string }>();
  const deviceId = Number(id);

  const { currentUser } = useAuthStore();
  const {
    data: deviceData,
    isLoading: deviceLoading,
    isError: deviceError,
  } = useAttendanceDevice(deviceId);
  const {
    data: employeesData,
    isLoading: employeesLoading,
    isError: employeesError,
    error: employeesErrorObj,
  } = useEmployeesByDevice(deviceId);
  const deleteMappingMutation = useDeleteEmployeeAttendanceDevice();

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editMapping, setEditMapping] =
    useState<EmployeeAttendanceDeviceDto | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [mappingToDelete, setMappingToDelete] =
    useState<EmployeeAttendanceDeviceDto | null>(null);

  const device = deviceData?.data;
  const employees = employeesData?.data ?? [];

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.attendanceDevice.update,
  );

  function handleEditClick(mapping: EmployeeAttendanceDeviceDto) {
    setEditMapping(mapping);
    setEditDialogOpen(true);
  }

  function handleEditClose() {
    setEditDialogOpen(false);
    setEditMapping(null);
  }

  function handleDeleteClick(mapping: EmployeeAttendanceDeviceDto) {
    setMappingToDelete(mapping);
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!mappingToDelete) return;

    deleteMappingMutation.mutate(mappingToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("attendance.deviceEmployee.removeSuccess"));
        } else {
          showError(
            result.message || t("attendance.deviceEmployee.removeError"),
          );
        }
        setDeleteDialogOpen(false);
        setMappingToDelete(null);
      },
      onError: () => {
        showError(t("attendance.deviceEmployee.removeError"));
        setDeleteDialogOpen(false);
        setMappingToDelete(null);
      },
    });
  }

  if (deviceLoading) {
    return <PageLoading />;
  }

  if (deviceError || !device) {
    return <PageError message={t("attendance.device.loadError")} />;
  }

  return (
    <PageShell maxWidth={1200}>
      <PageHeader
        title={t("attendance.deviceEmployee.title")}
        subtitle={device.name}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.device.title"), to: "/attendance/devices" },
          { label: device.name },
        ]}
        actions={
          canUpdate ? (
            <Button
              variant="contained"
              onClick={() => setAddDialogOpen(true)}
              startIcon={<Add />}
            >
              {t("attendance.deviceEmployee.addEmployee")}
            </Button>
          ) : undefined
        }
      />

      <SectionCard>
        {employeesLoading && <LoadingSkeleton rows={5} columns={4} />}

        {employeesError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={
                employeesErrorObj?.message ??
                t("attendance.deviceEmployee.loadError")
              }
            />
          </Box>
        )}

        {!employeesLoading && !employeesError && employees.length === 0 && (
          <EmptyState
            title={t("attendance.deviceEmployee.noEmployees")}
            description={t("attendance.deviceEmployee.noEmployeesDescription")}
            action={
              canUpdate ? (
                <Button
                  variant="contained"
                  onClick={() => setAddDialogOpen(true)}
                >
                  {t("attendance.deviceEmployee.addEmployee")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!employeesLoading && !employeesError && employees.length > 0 && (
          <TableRegion label={t("attendance.deviceEmployee.employee")}>
            <Table
              size={isMobile ? "small" : "medium"}
              sx={{ minWidth: { xs: 400, sm: 600 } }}
            >
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: { xs: "40%", md: "35%" } }}>
                    {t("attendance.deviceEmployee.employee")}
                  </TableCell>
                  <TableCell sx={{ width: { xs: "35%", md: "30%" } }}>
                    {t("attendance.deviceEmployee.deviceEmployeeId")}
                  </TableCell>
                  {!isMobile && (
                    <TableCell sx={{ width: "20%" }}>
                      {t("attendance.device.deviceName")}
                    </TableCell>
                  )}
                  {canUpdate && (
                    <TableCell
                      sx={{ width: { xs: 100, md: 150 }, textAlign: "end" }}
                    >
                      {t("common.actions")}
                    </TableCell>
                  )}
                </TableRow>
              </TableHead>

              <TableBody>
                {employees.map((mapping) => (
                  <TableRow key={mapping.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {mapping.employeeName}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {mapping.deviceEmployeeId}
                      </Typography>
                    </TableCell>

                    {!isMobile && (
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {mapping.deviceName}
                        </Typography>
                      </TableCell>
                    )}

                    {canUpdate && (
                      <TableCell sx={{ textAlign: "end" }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          <Tooltip
                            title={t("attendance.deviceEmployee.editId")}
                          >
                            <IconButton
                              size="small"
                              onClick={() => handleEditClick(mapping)}
                              aria-label={t("attendance.deviceEmployee.editId")}
                              sx={{ color: "text.secondary" }}
                            >
                              &#9998;
                            </IconButton>
                          </Tooltip>

                          <Tooltip
                            title={t("attendance.deviceEmployee.remove")}
                          >
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteClick(mapping)}
                              aria-label={t("attendance.deviceEmployee.remove")}
                              sx={{ color: "error.main" }}
                            >
                              &#128465;
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </SectionCard>

      <AddEmployeeToDeviceDialog
        open={addDialogOpen}
        deviceId={deviceId}
        deviceName={device.name}
        onClose={() => setAddDialogOpen(false)}
      />

      <EditDeviceEmployeeIdDialog
        open={editDialogOpen}
        mapping={editMapping}
        onClose={handleEditClose}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("attendance.deviceEmployee.removeTitle")}
        message={t("attendance.deviceEmployee.removeMessage")}
        itemName={mappingToDelete?.employeeName}
        confirmLabel={t("attendance.deviceEmployee.remove")}
        confirmColor="error"
        loading={deleteMappingMutation.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setMappingToDelete(null);
        }}
      />
    </PageShell>
  );
}
