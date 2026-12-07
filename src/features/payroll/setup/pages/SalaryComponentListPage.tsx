import {
  Box,
  Button,
  Card,
  Chip,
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
import { useId, useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  AccessDenied,
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
  PageShell,
  TableRegion,
} from "../../../../components";
import { rowKeyboardProps } from "../../../../components/tableRowKeyboard";
import { useDeleteSalaryComponent } from "../hooks/useDeleteSalaryComponent";
import { useSalaryComponents } from "../hooks/useSalaryComponents";
import {
  CalculationType,
  SalaryComponentType,
} from "../types/salaryComponent.types";

const TYPE_LABELS: Record<number, string> = {
  [SalaryComponentType.Basic]: "salaryComponent.typeBasic",
  [SalaryComponentType.Allowance]: "salaryComponent.typeAllowance",
  [SalaryComponentType.Deduction]: "salaryComponent.typeDeduction",
};

const TYPE_COLORS: Record<number, "info" | "success" | "warning"> = {
  [SalaryComponentType.Basic]: "info",
  [SalaryComponentType.Allowance]: "success",
  [SalaryComponentType.Deduction]: "warning",
};

const CALC_LABELS: Record<number, string> = {
  [CalculationType.FixedAmount]: "salaryComponent.calcFixed",
  [CalculationType.Percentage]: "salaryComponent.calcPercentage",
};

export function SalaryComponentListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const tableTitleId = useId();
  const { showError, showSuccess } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { currentUser } = useAuthStore();
  const deleteComponent = useDeleteSalaryComponent();

  const canView = hasPermission(
    currentUser?.permissions,
    permissions.payroll.view,
  );
  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payroll.create,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.payroll.delete,
  );

  const { data, isLoading, isError, error } = useSalaryComponents(canView);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [componentToDelete, setComponentToDelete] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const components = data?.data ?? [];

  function handleDeleteClick(id: number, name: string) {
    setComponentToDelete({ id, name });
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!componentToDelete) return;

    deleteComponent.mutate(componentToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("salaryComponent.deleteSuccess"));
        } else {
          showError(result.message || t("salaryComponent.deleteError"));
        }
        setDeleteDialogOpen(false);
        setComponentToDelete(null);
      },
      onError: () => {
        showError(t("salaryComponent.deleteError"));
        setDeleteDialogOpen(false);
        setComponentToDelete(null);
      },
    });
  }

  function handleDeleteCancel() {
    setDeleteDialogOpen(false);
    setComponentToDelete(null);
  }

  if (!canView) {
    return (
      <PageShell>
        <PageHeader
          titleId={tableTitleId}
          title={t("salaryComponent.title")}
          subtitle={t("salaryComponent.subtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("salaryComponent.title") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        titleId={tableTitleId}
        title={t("salaryComponent.title")}
        subtitle={t("salaryComponent.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("salaryComponent.title") },
        ]}
        actions={
          canCreate ? (
            <Button
              variant="contained"
              onClick={() => navigate("/payroll/salary-components/new")}
              startIcon={<Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>}
            >
              {t("salaryComponent.create")}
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
        {isLoading && <LoadingSkeleton rows={5} columns={7} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("salaryComponent.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && components.length === 0 && (
          <EmptyState
            title={t("salaryComponent.noComponents")}
            description={t("salaryComponent.noComponentsDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/payroll/salary-components/new")}
                >
                  {t("salaryComponent.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && components.length > 0 && (
          <TableRegion labelId={tableTitleId}>
            <Table
              size={isMobile ? "small" : "medium"}
              sx={{ minWidth: { xs: 600, sm: 900 } }}
            >
              <TableHead>
                <TableRow>
                  <TableCell>{t("salaryComponent.code")}</TableCell>
                  <TableCell>{t("salaryComponent.nameEn")}</TableCell>
                  {!isMobile && (
                    <TableCell>{t("salaryComponent.nameAr")}</TableCell>
                  )}
                  <TableCell>{t("salaryComponent.type")}</TableCell>
                  <TableCell>{t("salaryComponent.calculationType")}</TableCell>
                  {!isMobile && (
                    <TableCell>{t("salaryComponent.taxable")}</TableCell>
                  )}
                  {!isMobile && (
                    <TableCell>{t("salaryComponent.attendanceRelated")}</TableCell>
                  )}
                  <TableCell
                    sx={{ width: { xs: 100, md: 120 }, textAlign: "end" }}
                  >
                    {t("common.actions")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {components.map((comp) => (
                  <TableRow
                    key={comp.id}
                    hover
                    sx={{ cursor: "pointer" }}
                    {...rowKeyboardProps(() =>
                      navigate(`/payroll/salary-components/${comp.id}/edit`),
                    )}
                    onClick={() =>
                      navigate(`/payroll/salary-components/${comp.id}/edit`)
                    }
                  >
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}
                      >
                        {comp.code}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {comp.nameEn}
                      </Typography>
                    </TableCell>
                    {!isMobile && (
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {comp.nameAr}
                        </Typography>
                      </TableCell>
                    )}
                    <TableCell>
                      <Chip
                        label={t(
                          comp.type != null ? TYPE_LABELS[comp.type] ?? "" : "",
                        )}
                        color={
                          comp.type != null
                            ? TYPE_COLORS[comp.type] ?? "default"
                            : "default"
                        }
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {t(
                          comp.calculationType != null
                            ? CALC_LABELS[comp.calculationType] ?? ""
                            : "",
                        )}
                      </Typography>
                    </TableCell>
                    {!isMobile && (
                      <TableCell>
                        <Chip
                          label={comp.isTaxable ? t("common.yes") : t("common.no")}
                          color={comp.isTaxable ? "warning" : "default"}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                    )}
                    {!isMobile && (
                      <TableCell>
                        <Chip
                          label={
                            comp.isAttendanceRelated
                              ? t("common.yes")
                              : t("common.no")
                          }
                          color={comp.isAttendanceRelated ? "info" : "default"}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                    )}
                    <TableCell
                      sx={{ textAlign: "end" }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Box
                        sx={{ display: "flex", justifyContent: "flex-end", gap: 0.5 }}
                      >
                        <Tooltip title={t("common.edit")}>
                          <IconButton
                            size="small"
                            onClick={() =>
                              navigate(
                                `/payroll/salary-components/${comp.id}/edit`,
                              )
                            }
                            aria-label={t("common.edit")}
                            sx={{ color: "text.secondary" }}
                          >
                            ✎
                          </IconButton>
                        </Tooltip>
                        {canDelete && (
                          <Tooltip title={t("common.delete")}>
                            <IconButton
                              size="small"
                              onClick={() =>
                                handleDeleteClick(
                                  comp.id,
                                  comp.nameEn || comp.nameAr,
                                )
                              }
                              aria-label={t("common.delete")}
                              sx={{ color: "error.main" }}
                            >
                              🗑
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
        )}
      </Card>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("salaryComponent.deleteTitle")}
        message={t("salaryComponent.deleteMessage")}
        itemName={componentToDelete?.name}
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={deleteComponent.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
      />
    </PageShell>
  );
}
