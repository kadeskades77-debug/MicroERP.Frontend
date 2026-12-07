import {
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
} from "@mui/material";
import { useId, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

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
  PageShell,
  TableRegion,
} from "../../../components";
import { useDeletedDepartments } from "../hooks/useDeletedDepartments";
import { useRestoreDepartment } from "../hooks/useRestoreDepartment";
import { departmentKeys } from "../query-keys";
import { getLocalizedName } from "../types/department.types";

export function DeletedDepartmentListPage() {
  const { t, language } = useTranslation();
  const tableTitleId = useId();
  const queryClient = useQueryClient();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const { data, isLoading, isError, error } = useDeletedDepartments();
  const restoreDepartment = useRestoreDepartment();

  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [departmentToRestore, setDepartmentToRestore] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const canRestore = hasPermission(
    currentUser?.permissions,
    permissions.department.delete,
  );

  const departments = data?.data ?? [];

  function handleRestoreClick(id: number, name: string) {
    setDepartmentToRestore({ id, name });
    setRestoreDialogOpen(true);
  }

  function handleRestoreConfirm() {
    if (!departmentToRestore) return;

    restoreDepartment.mutate(departmentToRestore.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("department.restoreSuccess"));
          void queryClient.invalidateQueries({
            queryKey: departmentKeys.deleted(),
          });
        } else {
          showError(result.message || t("department.restoreError"));
        }
        setRestoreDialogOpen(false);
        setDepartmentToRestore(null);
      },
      onError: () => {
        showError(t("department.restoreError"));
        setRestoreDialogOpen(false);
        setDepartmentToRestore(null);
      },
    });
  }

  function handleRestoreCancel() {
    setRestoreDialogOpen(false);
    setDepartmentToRestore(null);
  }

  return (
    <PageShell>
      <PageHeader
        titleId={tableTitleId}
        title={t("department.deletedTitle")}
        subtitle={t("department.deletedSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("department.title"), to: "/admin/departments" },
          { label: t("department.deletedTitle") },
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
        {isLoading && <LoadingSkeleton rows={5} columns={6} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("department.loadDeletedError")} />
          </Box>
        )}

        {!isLoading && !isError && departments.length === 0 && (
          <EmptyState
            title={t("department.noDeletedDepartments")}
            description={t("department.noDeletedDepartmentsDescription")}
          />
        )}

        {!isLoading && !isError && departments.length > 0 && (
          <TableRegion labelId={tableTitleId}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t("department.code")}</TableCell>
                  <TableCell>{t("department.nameEn")}</TableCell>
                  <TableCell>{t("department.nameAr")}</TableCell>
                  <TableCell>{t("department.manager")}</TableCell>
                  <TableCell align="right">{t("department.employeeCount")}</TableCell>
                  <TableCell align="right">{t("department.actions")}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {departments.map((dept) => (
                  <TableRow key={dept.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {dept.code}
                      </Typography>
                    </TableCell>
                    <TableCell>{dept.nameEn}</TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {dept.nameAr}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {dept.managerName ?? "—"}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" sx={{ fontVariantNumeric: "tabular-nums" }}>
                        {dept.employeeCount}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      {canRestore && (
                        <Tooltip title={t("department.restore")}>
                          <Button
                            size="small"
                            variant="outlined"
                            color="success"
                            onClick={() =>
                              handleRestoreClick(dept.id,                               getLocalizedName(dept, language))
                            }
                            sx={{ textTransform: "none", fontWeight: 500 }}
                          >
                            {t("department.restore")}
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
        title={t("department.restore")}
        message={t("department.confirmRestore")}
        itemName={departmentToRestore?.name}
        confirmLabel={t("department.restore")}
        confirmColor="success"
        loading={restoreDepartment.isPending}
        onConfirm={handleRestoreConfirm}
        onCancel={handleRestoreCancel}
      />
    </PageShell>
  );
}
