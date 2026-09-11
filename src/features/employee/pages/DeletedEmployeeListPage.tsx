import {
  Avatar,
  Box,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useAuthStore } from "../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
} from "../../../components";
import { useDeletedEmployees } from "../hooks/useDeletedEmployees";
import { useRestoreEmployee } from "../hooks/useRestoreEmployee";
import { employeeKeys } from "../query-keys";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function DeletedEmployeeListPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { currentUser } = useAuthStore();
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
      onSuccess: (result) => {
        if (result.success) {
          setRestoreDialogOpen(false);
          setEmployeeToRestore(null);
          void queryClient.invalidateQueries({
            queryKey: employeeKeys.deleted(),
          });
        } else {
          setRestoreDialogOpen(false);
          setEmployeeToRestore(null);
          alert(result.message || t("employee.restoreError"));
        }
      },
      onError: () => {
        setRestoreDialogOpen(false);
        setEmployeeToRestore(null);
        alert(t("employee.restoreError"));
      },
    });
  }

  function handleRestoreCancel() {
    setRestoreDialogOpen(false);
    setEmployeeToRestore(null);
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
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
        {isLoading && <LoadingSkeleton rows={5} columns={7} />}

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
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t("employee.fullName")}</TableCell>
                  <TableCell>{t("employee.email")}</TableCell>
                  <TableCell>{t("employee.phone")}</TableCell>
                  <TableCell>{t("employee.departmentName")}</TableCell>
                  <TableCell>{t("employee.positionName")}</TableCell>
                  <TableCell align="right">{t("employee.salary")}</TableCell>
                  <TableCell align="right">{t("employee.actions")}</TableCell>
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
                            bgcolor: "grey.300",
                            color: "grey.600",
                          }}
                        >
                          {getInitials(emp.fullName)}
                        </Avatar>
                        <Box>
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
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {emp.email ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {emp.phone}
                      </Typography>
                    </TableCell>
                    <TableCell>{emp.departmentName}</TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {emp.positionName ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}>
                        {emp.salary.toLocaleString()}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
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
          </TableContainer>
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
    </Box>
  );
}
