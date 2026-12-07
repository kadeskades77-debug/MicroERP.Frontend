import {
  Avatar,
  Box,
  Button,
  Card,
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

import { hasPermission, permissions } from "../../../app/authorization";
import { formatNumber, useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  TableRegion,
} from "../../../components";
import { useDeletedEmployees } from "../hooks/useDeletedEmployees";
import { getInitials } from "../utils/photoUtils";
import { useRestoreEmployee } from "../hooks/useRestoreEmployee";

export function DeletedEmployeeListPage() {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { currentUser } = useAuthStore();
  const { showError, showSuccess } = useSnackbar();
  const { data, isLoading, isError, error } = useDeletedEmployees();
  const restoreEmployee = useRestoreEmployee();

  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [employeeToRestore, setEmployeeToRestore] = useState<{
    id: number;
    fullName: string;
  } | null>(null);

  const canRestore = hasPermission(
    currentUser?.permissions,
    permissions.employee.delete,
  );

  const employees = data?.data ?? [];

  function handleRestoreClick(id: number, fullName: string) {
    setEmployeeToRestore({ id, fullName });
    setRestoreDialogOpen(true);
  }

  function handleRestoreConfirm() {
    if (!employeeToRestore) return;

    restoreEmployee.mutate(employeeToRestore.id, {
      onSuccess: () => {
        setRestoreDialogOpen(false);
        setEmployeeToRestore(null);
        showSuccess(t("employee.restoreSuccess"));
      },
      onError: (mutationError) => {
        setRestoreDialogOpen(false);
        setEmployeeToRestore(null);
        showError(
          getApiErrorMessage(mutationError, t("employee.restoreError")),
        );
      },
    });
  }

  function handleRestoreCancel() {
    setRestoreDialogOpen(false);
    setEmployeeToRestore(null);
  }

  return (
    <PageShell width="list">
      <PageHeader
        title={t("employee.deletedTitle")}
        subtitle={t("employee.deletedSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("employee.title"), to: "/employees" },
          { label: t("employee.deletedTitle") },
        ]}
      />

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        {isLoading && (
          <LoadingSkeleton rows={5} columns={isMobile ? 4 : 7} />
        )}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("employee.loadDeletedError")} />
          </Box>
        )}

        {!isLoading && !isError && employees.length === 0 && (
          <EmptyState
            title={t("employee.noDeletedEmployees")}
            description={t("employee.noDeletedEmployeesDescription")}
          />
        )}

        {!isLoading && !isError && employees.length > 0 && (
          <TableRegion label={t("employee.deletedTitle")}>
            <Table
              aria-label={t("employee.deletedTitle")}
              size={isMobile ? "small" : "medium"}
              sx={{ minWidth: { xs: 600, sm: 850 } }}
            >
              <TableHead>
                <TableRow>
                  <TableCell>{t("employee.fullName")}</TableCell>
                  {!isMobile && (
                    <TableCell>{t("employee.email")}</TableCell>
                  )}
                  {!isMobile && (
                    <TableCell>{t("employee.phone")}</TableCell>
                  )}
                  <TableCell>{t("employee.departmentName")}</TableCell>
                  {!isMobile && (
                    <TableCell>{t("employee.positionName")}</TableCell>
                  )}
                  <TableCell sx={{ textAlign: "end" }}>
                    {t("employee.salary")}
                  </TableCell>
                  <TableCell
                    sx={{ textAlign: "end", width: { xs: 100, md: 120 } }}
                  >
                    {t("employee.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {employees.map((emp) => (
                  <TableRow key={emp.id} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                        <Avatar
                          sx={{
                            width: 36,
                            height: 36,
                            fontSize: "0.8125rem",
                            fontWeight: 600,
                            bgcolor: "action.hover",
                            color: "text.secondary",
                          }}
                        >
                          {getInitials(emp.fullName)}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 600, lineHeight: 1.3 }}
                          >
                            {emp.fullName}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "text.secondary", fontSize: "0.75rem" }}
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
                          sx={{
                            color: "text.secondary",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {emp.email ?? "—"}
                        </Typography>
                      </TableCell>
                    )}
                    {!isMobile && (
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {emp.phone}
                        </Typography>
                      </TableCell>
                    )}
                    <TableCell>{emp.departmentName}</TableCell>
                    {!isMobile && (
                      <TableCell>
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          {emp.positionName ?? "—"}
                        </Typography>
                      </TableCell>
                    )}
                    <TableCell sx={{ textAlign: "end" }}>
                      <Typography variant="body2" sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                        {formatNumber(emp.salary)}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ textAlign: "end" }}>
                      {canRestore && (
                        <Tooltip title={t("employee.restore")}>
                          <Button
                            size="small"
                            variant="outlined"
                            color="success"
                            onClick={() =>
                              handleRestoreClick(emp.id, emp.fullName)
                            }
                            sx={{ textTransform: "none", fontWeight: 500 }}
                          >
                            {t("employee.restore")}
                          </Button>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </Card>

      <ConfirmDialog
        open={restoreDialogOpen}
        title={t("employee.restore")}
        message={t("employee.confirmRestore")}
        itemName={employeeToRestore?.fullName}
        confirmLabel={t("employee.restore")}
        confirmColor="success"
        loading={restoreEmployee.isPending}
        onConfirm={handleRestoreConfirm}
        onCancel={handleRestoreCancel}
      />
    </PageShell>
  );
}
