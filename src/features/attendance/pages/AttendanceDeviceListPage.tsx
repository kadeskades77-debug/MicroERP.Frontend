import Add from "@mui/icons-material/Add";
import Delete from "@mui/icons-material/Delete";
import Edit from "@mui/icons-material/Edit";
import Pause from "@mui/icons-material/Pause";
import People from "@mui/icons-material/People";
import PlayArrow from "@mui/icons-material/PlayArrow";
import {
  Box,
  Button,
  Card,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  FilterBar,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  SearchField,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import {
  useAttendanceDevices,
  useDeleteAttendanceDevice,
  useActivateAttendanceDevice,
  useDeactivateAttendanceDevice,
} from "../hooks/useAttendanceDevices";
import { ConnectionType } from "../types/attendance.types";

const CONNECTION_TYPE_LABELS: Record<ConnectionType, string> = {
  [ConnectionType.Network]: "attendance.device.network",
  [ConnectionType.API]: "attendance.device.api",
  [ConnectionType.FileImport]: "attendance.device.fileImport",
};

export function AttendanceDeviceListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [connectionTypeFilter, setConnectionTypeFilter] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);

  const filters = {
    search: searchText || undefined,
    isActive:
      statusFilter === "active"
        ? true
        : statusFilter === "inactive"
          ? false
          : undefined,
    connectionType: connectionTypeFilter
      ? (Number(connectionTypeFilter) as ConnectionType)
      : undefined,
    pageNumber: page + 1,
    pageSize: rowsPerPage,
  };

  const { data, isLoading, isError, error } = useAttendanceDevices(filters);
  const { currentUser } = useAuthStore();
  const deleteDevice = useDeleteAttendanceDevice();
  const activateDevice = useActivateAttendanceDevice();
  const deactivateDevice = useDeactivateAttendanceDevice();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deviceToDelete, setDeviceToDelete] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.attendanceDevice.create,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.attendanceDevice.delete,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.attendanceDevice.update,
  );

  const devices = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;

  function handleSearchChange(value: string) {
    setSearchText(value);
    setPage(0);
  }

  function handleStatusFilterChange(value: string) {
    setStatusFilter(value);
    setPage(0);
  }

  function handleConnectionTypeFilterChange(value: string) {
    setConnectionTypeFilter(value);
    setPage(0);
  }

  function handleClearFilters() {
    setSearchText("");
    setStatusFilter("");
    setConnectionTypeFilter("");
    setPage(0);
  }

  function handleChangePage(_event: unknown, newPage: number) {
    setPage(newPage);
  }

  function handleChangeRowsPerPage(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  }

  function handleDeleteClick(id: number, name: string) {
    setDeviceToDelete({ id, name });
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!deviceToDelete) return;

    deleteDevice.mutate(deviceToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("attendance.device.deleteSuccess"));
        } else {
          showError(result.message || t("attendance.device.deleteError"));
        }
        setDeleteDialogOpen(false);
        setDeviceToDelete(null);
      },
      onError: () => {
        showError(t("attendance.device.deleteError"));
        setDeleteDialogOpen(false);
        setDeviceToDelete(null);
      },
    });
  }

  function handleDeleteCancel() {
    setDeleteDialogOpen(false);
    setDeviceToDelete(null);
  }

  function handleActivate(id: number) {
    activateDevice.mutate(id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("attendance.device.activateSuccess"));
        } else {
          showError(result.message || t("attendance.device.statusError"));
        }
      },
      onError: () => {
        showError(t("attendance.device.statusError"));
      },
    });
  }

  function handleDeactivate(id: number) {
    deactivateDevice.mutate(id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("attendance.device.deactivateSuccess"));
        } else {
          showError(result.message || t("attendance.device.statusError"));
        }
      },
      onError: () => {
        showError(t("attendance.device.statusError"));
      },
    });
  }

  const hasActiveFilters =
    searchText || statusFilter || connectionTypeFilter;

  return (
    <PageShell width="list">
      <PageHeader
        title={t("attendance.device.title")}
        subtitle={t("attendance.device.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("attendance.device.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/attendance/devices/new")}
              startIcon={<Add />}
            >
              {t("attendance.device.create")}
            </Button>
          ) : undefined
        }
      />

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <FilterBar>
          <SearchField
            placeholder={t("attendance.device.searchPlaceholder")}
            value={searchText}
            onChange={handleSearchChange}
          />

          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("attendance.device.filterStatus")}</InputLabel>
            <Select
              value={statusFilter}
              label={t("attendance.device.filterStatus")}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">
                {t("attendance.device.filterAllStatus")}
              </MenuItem>
              <MenuItem value="active">
                {t("attendance.device.active")}
              </MenuItem>
              <MenuItem value="inactive">
                {t("attendance.device.inactive")}
              </MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>
              {t("attendance.device.filterConnectionType")}
            </InputLabel>
            <Select
              value={connectionTypeFilter}
              label={t("attendance.device.filterConnectionType")}
              onChange={(e) =>
                handleConnectionTypeFilterChange(e.target.value)
              }
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">
                {t("attendance.device.filterAllTypes")}
              </MenuItem>
              <MenuItem value={ConnectionType.Network}>
                {t("attendance.device.network")}
              </MenuItem>
              <MenuItem value={ConnectionType.API}>
                {t("attendance.device.api")}
              </MenuItem>
              <MenuItem value={ConnectionType.FileImport}>
                {t("attendance.device.fileImport")}
              </MenuItem>
            </Select>
          </FormControl>

          {hasActiveFilters && (
            <Button
              size="small"
              onClick={handleClearFilters}
              sx={{ color: "text.secondary" }}
            >
              {t("attendance.device.clearFilters")}
            </Button>
          )}
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={6} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={error?.message ?? t("attendance.device.loadError")}
            />
          </Box>
        )}

        {!isLoading && !isError && devices.length === 0 && (
          <EmptyState
            title={t("attendance.device.noDevices")}
            description={t("attendance.device.noDevicesDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/attendance/devices/new")}
                >
                  {t("attendance.device.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && devices.length > 0 && (
          <>
            <TableRegion label={t("attendance.device.title")}>
              <Table
                size={isMobile ? "small" : "medium"}
                sx={{ minWidth: { xs: 600, sm: 900 } }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: { xs: "auto", md: "20%" } }}>
                      {t("attendance.device.deviceName")}
                    </TableCell>
                    <TableCell sx={{ width: { xs: "25%", md: "15%" } }}>
                      {t("attendance.device.deviceCode")}
                    </TableCell>
                    {!isMobile && (
                      <TableCell sx={{ width: "15%" }}>
                        {t("attendance.device.ipAddress")}
                      </TableCell>
                    )}
                    {!isMobile && (
                      <TableCell sx={{ width: "15%" }}>
                        {t("attendance.device.location")}
                      </TableCell>
                    )}
                    <TableCell sx={{ width: "12%" }}>
                      {t("attendance.device.connectionType")}
                    </TableCell>
                    <TableCell sx={{ width: "10%" }}>
                      {t("attendance.device.status")}
                    </TableCell>
                    <TableCell
                      sx={{ width: { xs: 130, md: 170 }, textAlign: "end" }}
                    >
                      {t("attendance.device.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {devices.map((device) => (
                    <TableRow
                      key={device.id}
                      hover
                      sx={{
                        cursor: "pointer",
                        "&:hover": {
                          backgroundColor: "action.hover",
                        },
                      }}
                      {...rowKeyboardProps(() =>
                        navigate(`/attendance/devices/${device.id}/edit`),
                      )}
                      onClick={() =>
                        navigate(`/attendance/devices/${device.id}/edit`)
                      }
                    >
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500 }}
                        >
                          {device.name}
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
                          {device.deviceCode}
                        </Typography>
                      </TableCell>

                      {!isMobile && (
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ color: "text.secondary" }}
                          >
                            {device.ipAddress ? (
                              <span dir="ltr">{device.ipAddress}</span>
                            ) : (
                              t("common.notAvailable")
                            )}
                          </Typography>
                        </TableCell>
                      )}

                      {!isMobile && (
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{ color: "text.secondary" }}
                          >
                            {device.location || t("common.notAvailable")}
                          </Typography>
                        </TableCell>
                      )}

                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {t(
                            CONNECTION_TYPE_LABELS[device.connectionType] ??
                              "attendance.device.network",
                          )}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <StatusBadge
                          label={
                            device.isActiveDevice
                              ? t("attendance.device.active")
                              : t("attendance.device.inactive")
                          }
                          variant={
                            device.isActiveDevice ? "active" : "default"
                          }
                        />
                      </TableCell>

                      <TableCell
                        sx={{ textAlign: "end" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          <Tooltip title={t("attendance.device.manageEmployees")}>
                            <IconButton
                              size="small"
                              onClick={() =>
                                navigate(
                                  `/attendance/devices/${device.id}/employees`,
                                )
                              }
                              aria-label={t("attendance.device.manageEmployees")}
                              sx={{ color: "text.secondary" }}
                            >
                              <People fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          {canUpdate && (
                            <Tooltip title={t("attendance.device.edit")}>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  navigate(
                                    `/attendance/devices/${device.id}/edit`,
                                  )
                                }
                                aria-label={t("attendance.device.edit")}
                                sx={{ color: "text.secondary" }}
                              >
                                <Edit fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}

                          {canUpdate && (
                            <Tooltip
                              title={
                                device.isActiveDevice
                                  ? t("attendance.device.deactivate")
                                  : t("attendance.device.activate")
                              }
                            >
                              <IconButton
                                size="small"
                                onClick={() =>
                                  device.isActiveDevice
                                    ? handleDeactivate(device.id)
                                    : handleActivate(device.id)
                                }
                                aria-label={
                                  device.isActiveDevice
                                    ? t("attendance.device.deactivate")
                                    : t("attendance.device.activate")
                                }
                                sx={{
                                  color: device.isActiveDevice
                                    ? "warning.main"
                                    : "success.main",
                                }}
                              >
                                {device.isActiveDevice ? <Pause fontSize="small" /> : <PlayArrow fontSize="small" />}
                              </IconButton>
                            </Tooltip>
                          )}

                          {canDelete && (
                            <Tooltip title={t("attendance.device.delete")}>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  handleDeleteClick(device.id, device.name)
                                }
                                aria-label={t("attendance.device.delete")}
                                sx={{ color: "error.main" }}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableRegion>

            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[10, 20, 50, 100]}
              sx={{
                borderTop: 1,
                borderColor: "divider",
              }}
            />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("attendance.device.deleteTitle")}
        message={t("attendance.device.deleteMessage")}
        itemName={deviceToDelete?.name}
        confirmLabel={t("attendance.device.delete")}
        confirmColor="error"
        loading={deleteDevice.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </PageShell>
  );
}
