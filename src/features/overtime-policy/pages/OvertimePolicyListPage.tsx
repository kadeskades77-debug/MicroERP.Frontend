import { useId, useState } from "react";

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
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  AccessDenied,
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  StatusBadge,
  TableRegion,
} from "../../../components";
import { rowKeyboardProps } from "../../../components/tableRowKeyboard";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { useDeleteOvertimePolicy } from "../hooks/useDeleteOvertimePolicy";
import { useOvertimePolicies } from "../hooks/useOvertimePolicies";
import type { OvertimePolicyDto } from "../types/overtimePolicy.types";

export function OvertimePolicyListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const tableTitleId = useId();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.overtimePolicy.view,
  );
  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.overtimePolicy.create,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.overtimePolicy.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.overtimePolicy.delete,
  );

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [policyToDelete, setPolicyToDelete] =
    useState<OvertimePolicyDto | null>(null);

  const { data, isLoading, isError, error } = useOvertimePolicies({
    enabled: canView,
  });
  const deleteMutation = useDeleteOvertimePolicy();

  const policies: OvertimePolicyDto[] = data?.data ?? [];

  function handleDeleteClick(policy: OvertimePolicyDto) {
    setPolicyToDelete(policy);
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!policyToDelete) return;
    deleteMutation.mutate(policyToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("overtimePolicy.deleteSuccess"));
          setDeleteDialogOpen(false);
          setPolicyToDelete(null);
        } else {
          showError(result.message || t("overtimePolicy.deleteError"));
        }
      },
      onError: (mutationError) => {
        showError(
          getApiErrorMessage(mutationError, t("overtimePolicy.deleteError")),
        );
      },
    });
  }

  if (!canView) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("overtimePolicy.title")}
          subtitle={t("overtimePolicy.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("overtimePolicy.title") },
          ]}
        />
        <Card
          elevation={0}
          sx={{ border: 1, borderColor: "divider", borderRadius: 3 }}
        >
          <AccessDenied />
        </Card>
      </PageShell>
    );
  }

  if (isLoading) {
    return (
      <PageShell width="list">
        <PageHeader
          title={t("overtimePolicy.title")}
          subtitle={t("overtimePolicy.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("overtimePolicy.title") },
          ]}
        />
        <LoadingSkeleton rows={5} columns={10} />
      </PageShell>
    );
  }

  return (
    <PageShell width="list">
      <PageHeader
        titleId={tableTitleId}
        title={t("overtimePolicy.title")}
        subtitle={t("overtimePolicy.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("overtimePolicy.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => void navigate("/overtime-policies/new")}
            >
              {t("overtimePolicy.create")}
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
        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={getApiErrorMessage(error, t("overtimePolicy.loadError"))}
            />
          </Box>
        )}

        {!isLoading && !isError && policies.length === 0 && (
          <EmptyState
            title={t("overtimePolicy.noPolicies")}
            description={t("overtimePolicy.noPoliciesDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => void navigate("/overtime-policies/new")}
                >
                  {t("overtimePolicy.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && policies.length > 0 && (
          <TableRegion labelId={tableTitleId}>
            <Table sx={{ minWidth: { xs: 900, sm: 1200 } }}>
              <TableHead>
                <TableRow>
                  <TableCell>{t("overtimePolicy.name")}</TableCell>
                  <TableCell align="center">
                    {t("overtimePolicy.normalMultiplier")}
                  </TableCell>
                  <TableCell align="center">
                    {t("overtimePolicy.weekendMultiplier")}
                  </TableCell>
                  <TableCell align="center">
                    {t("overtimePolicy.holidayMultiplier")}
                  </TableCell>
                  <TableCell align="center">
                    {t("overtimePolicy.workingHoursPerDay")}
                  </TableCell>
                  <TableCell align="center">
                    {t("overtimePolicy.maxHoursPerDay")}
                  </TableCell>
                  <TableCell align="center">
                    {t("overtimePolicy.requireApproval")}
                  </TableCell>
                  <TableCell align="center">
                    {t("overtimePolicy.isDefault")}
                  </TableCell>
                  <TableCell align="center">
                    {t("overtimePolicy.isActive")}
                  </TableCell>
                  <TableCell sx={{ width: 140 }} align="right">
                    {t("overtimePolicy.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {policies.map((policy) => (
                  <TableRow
                    key={policy.id}
                    hover
                    sx={{
                      cursor: "pointer",
                      "&:hover": { backgroundColor: "action.hover" },
                    }}
                    {...rowKeyboardProps(() =>
                      void navigate(`/overtime-policies/${policy.id}`),
                    )}
                    onClick={() => void navigate(`/overtime-policies/${policy.id}`)}
                  >
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {policy.name}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {policy.normalMultiplier}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {policy.weekendMultiplier}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {policy.holidayMultiplier}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {policy.workingHoursPerDay}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {policy.maxHoursPerDay}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <StatusBadge
                        label={
                          policy.requireApproval
                            ? t("overtimePolicy.yes")
                            : t("overtimePolicy.no")
                        }
                        variant={policy.requireApproval ? "info" : "default"}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <StatusBadge
                        label={
                          policy.isDefault
                            ? t("overtimePolicy.default")
                            : t("overtimePolicy.notDefault")
                        }
                        variant={policy.isDefault ? "warning" : "default"}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <StatusBadge
                        label={
                          policy.isActive
                            ? t("overtimePolicy.active")
                            : t("overtimePolicy.inactive")
                        }
                        variant={policy.isActive ? "active" : "default"}
                      />
                    </TableCell>
                    <TableCell
                      align="right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          gap: 0.5,
                          justifyContent: "flex-end",
                        }}
                      >
                        <Tooltip title={t("overtimePolicy.viewDetails")}>
                          <Button
                            size="small"
                            aria-label={t("overtimePolicy.viewDetails")}
                            onClick={() =>
                              void navigate(`/overtime-policies/${policy.id}`)
                            }
                            sx={{
                              color: "text.secondary",
                              minWidth: 0,
                              px: 1,
                            }}
                          >
                            →
                          </Button>
                        </Tooltip>
                        {canUpdate && (
                          <Tooltip title={t("overtimePolicy.edit")}>
                            <Button
                              size="small"
                              aria-label={t("overtimePolicy.edit")}
                              onClick={() =>
                                void navigate(
                                  `/overtime-policies/${policy.id}/edit`,
                                )
                              }
                              sx={{
                                color: "text.secondary",
                                minWidth: 0,
                                px: 1,
                              }}
                            >
                              ✎
                            </Button>
                          </Tooltip>
                        )}
                        {canDelete && (
                          <Tooltip title={t("overtimePolicy.delete")}>
                            <Button
                              size="small"
                              color="error"
                              aria-label={t("overtimePolicy.delete")}
                              disabled={policy.isDefault}
                              onClick={() => handleDeleteClick(policy)}
                              sx={{ minWidth: 0, px: 1 }}
                            >
                              ✕
                            </Button>
                          </Tooltip>
                        )}
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableRegion>
        )}
      </Card>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("overtimePolicy.deleteConfirmTitle")}
        message={t("overtimePolicy.deleteConfirmMessage")}
        itemName={policyToDelete?.name}
        confirmLabel={t("overtimePolicy.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setPolicyToDelete(null);
        }}
      />
    </PageShell>
  );
}
