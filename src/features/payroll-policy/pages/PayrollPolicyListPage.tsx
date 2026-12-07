import { useId, useMemo, useState } from "react";

import {
  Box,
  Button,
  Card,
  IconButton,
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
import { formatNumber, useTranslation } from "../../../app/i18n";
import { componentTokens, typeScale } from "../../../app/theme/tokens";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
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
import { getApiErrorMessage } from "../../../services/api/apiError";
import { useAuthStore } from "../../auth/store/authStore";
import { useDeletePayrollPolicy } from "../hooks/useDeletePayrollPolicy";
import { usePayrollPolicies } from "../hooks/usePayrollPolicies";
import {
  getCalculationTypeLabel,
  type PayrollPolicyDto,
} from "../types/payrollPolicy.types";

export function PayrollPolicyListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useAuthStore();
  const { showError, showSuccess } = useSnackbar();
  const tableTitleId = useId();

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payrollPolicy.create,
  );
  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.payrollPolicy.update,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.payrollPolicy.delete,
  );

  const [searchText, setSearchText] = useState("");
  const [policyToDelete, setPolicyToDelete] =
    useState<PayrollPolicyDto | null>(null);

  const { data, isLoading, isError, error } = usePayrollPolicies();
  const deleteMutation = useDeletePayrollPolicy();

  const policies = useMemo(() => {
    const rows = data?.data ?? [];
    const query = searchText.trim().toLowerCase();

    if (!query) return rows;

    return rows.filter((policy) =>
      policy.name.toLowerCase().includes(query),
    );
  }, [data, searchText]);

  function handleDeleteConfirm() {
    if (!policyToDelete) return;

    deleteMutation.mutate(policyToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("payrollPolicy.deleteSuccess"));
          setPolicyToDelete(null);
        } else {
          showError(result.message || t("payrollPolicy.deleteError"));
        }
      },
      onError: (mutationError) => {
        showError(
          getApiErrorMessage(mutationError, t("payrollPolicy.deleteError")),
        );
      },
    });
  }

  function handleDeleteCancel() {
    setPolicyToDelete(null);
  }

  return (
    <PageShell width="list">
      <PageHeader
        titleId={tableTitleId}
        title={t("payrollPolicy.title")}
        subtitle={t("payrollPolicy.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("payrollPolicy.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/payroll-policies/new")}
            >
              {t("payrollPolicy.create")}
            </Button>
          ) : undefined
        }
      />

      <Card
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: `${componentTokens.card.radius}px`,
        }}
      >
        <FilterBar label={t("payrollPolicy.title")}>
          <SearchField
            placeholder={t("payrollPolicy.searchPlaceholder")}
            value={searchText}
            onChange={setSearchText}
          />
        </FilterBar>

        {isLoading && <LoadingSkeleton rows={5} columns={10} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError
              message={getApiErrorMessage(error, t("payrollPolicy.loadError"))}
            />
          </Box>
        )}

        {!isLoading && !isError && policies.length === 0 && (
          searchText.trim() !== "" ? (
            <EmptyState
              title={t("payrollPolicy.noMatches")}
              description={t("payrollPolicy.noMatchesDescription")}
            />
          ) : (
            <EmptyState
              title={t("payrollPolicy.noPolicies")}
              description={t("payrollPolicy.noPoliciesDescription")}
              action={
                canCreate ? (
                  <Button
                    variant="contained"
                    onClick={() => navigate("/payroll-policies/new")}
                  >
                    {t("payrollPolicy.create")}
                  </Button>
                ) : undefined
              }
            />
          )
        )}

        {!isLoading && !isError && policies.length > 0 && (
          <TableRegion labelId={tableTitleId}>
            <Table sx={{ minWidth: { xs: 960, md: 1280 } }}>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: "14%" }}>
                    {t("payrollPolicy.name")}
                  </TableCell>
                  <TableCell sx={{ width: "8%" }}>
                    {t("payrollPolicy.workingDays")}
                  </TableCell>
                  <TableCell sx={{ width: "10%" }}>
                    {t("payrollPolicy.workingMinutesPerDay")}
                  </TableCell>
                  <TableCell sx={{ width: "10%" }}>
                    {t("payrollPolicy.monthlyFreeMinutes")}
                  </TableCell>
                  <TableCell sx={{ width: "10%" }}>
                    {t("payrollPolicy.absentDeductionFactor")}
                  </TableCell>
                  <TableCell sx={{ width: "10%" }}>
                    {t("payrollPolicy.partialAttendance")}
                  </TableCell>
                  <TableCell sx={{ width: "12%" }}>
                    {t("payrollPolicy.partialAttendanceCalculationType")}
                  </TableCell>
                  <TableCell sx={{ width: "9%" }}>
                    {t("payrollPolicy.isDefault")}
                  </TableCell>
                  <TableCell sx={{ width: "9%" }}>
                    {t("payrollPolicy.isActive")}
                  </TableCell>
                  <TableCell
                    sx={{ width: { xs: 110, md: 130 } }}
                    align="right"
                  >
                    {t("payrollPolicy.actions")}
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
                      navigate(`/payroll-policies/${policy.id}`),
                    )}
                    onClick={() => navigate(`/payroll-policies/${policy.id}`)}
                  >
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: typeScale.cardTitle.fontWeight,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {policy.name}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {formatNumber(policy.workingDays)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {formatNumber(policy.workingMinutesPerDay)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {formatNumber(policy.monthlyFreeMinutes)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {formatNumber(policy.absentDeductionFactor)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={
                          policy.enablePartialAttendanceDeduction
                            ? t("payrollPolicy.yes")
                            : t("payrollPolicy.no")
                        }
                        variant={
                          policy.enablePartialAttendanceDeduction
                            ? "info"
                            : "default"
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ color: "text.secondary" }}>
                        {getCalculationTypeLabel(
                          policy.partialAttendanceCalculationType,
                          t,
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={
                          policy.isDefault
                            ? t("payrollPolicy.default")
                            : t("payrollPolicy.notDefault")
                        }
                        variant={policy.isDefault ? "warning" : "default"}
                      />
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={
                          policy.isActive
                            ? t("payrollPolicy.active")
                            : t("payrollPolicy.inactive")
                        }
                        variant={policy.isActive ? "active" : "default"}
                      />
                    </TableCell>
                    <TableCell
                      align="right"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "flex-end",
                          gap: 0.5,
                        }}
                      >
                        <Tooltip title={t("payrollPolicy.viewDetails")}>
                          <IconButton
                            size="small"
                            aria-label={t("payrollPolicy.viewDetails")}
                            onClick={() =>
                              navigate(`/payroll-policies/${policy.id}`)
                            }
                            sx={{ color: "text.secondary" }}
                          >
                            →
                          </IconButton>
                        </Tooltip>

                        {canUpdate && (
                          <Tooltip title={t("payrollPolicy.edit")}>
                            <IconButton
                              size="small"
                              aria-label={t("payrollPolicy.edit")}
                              onClick={() =>
                                navigate(`/payroll-policies/${policy.id}/edit`)
                              }
                              sx={{ color: "text.secondary" }}
                            >
                              ✎
                            </IconButton>
                          </Tooltip>
                        )}

                        {canDelete && (
                          <Tooltip
                            title={
                              policy.isDefault
                                ? t("payrollPolicy.deleteDefaultHint")
                                : t("payrollPolicy.delete")
                            }
                          >
                            <span>
                              <IconButton
                                size="small"
                                aria-label={t("payrollPolicy.delete")}
                                disabled={policy.isDefault}
                                onClick={() => setPolicyToDelete(policy)}
                                sx={{ color: "error.main" }}
                              >
                                🗑
                              </IconButton>
                            </span>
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
        open={policyToDelete !== null}
        title={t("payrollPolicy.deleteConfirmTitle")}
        message={t("payrollPolicy.deleteConfirmMessage")}
        itemName={policyToDelete?.name}
        confirmLabel={t("payrollPolicy.delete")}
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </PageShell>
  );
}
