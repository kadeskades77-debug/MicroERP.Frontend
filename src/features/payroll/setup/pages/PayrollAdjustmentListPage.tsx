import {
  Box,
  Button,
  Card,
  Chip,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../../app/authorization";
import { useTranslation } from "../../../../app/i18n";
import { useSnackbar } from "../../../../app/providers/SnackbarContext";
import { useAuthStore } from "../../../auth/store/authStore";
import {
  ConfirmDialog,
  EmptyState,
  LoadingSkeleton,
  PageError,
  PageHeader,
} from "../../../../components";
import { useDeletePayrollAdjustment } from "../hooks/useDeletePayrollAdjustment";
import { usePayrollAdjustments } from "../hooks/usePayrollAdjustments";
import { AdjustmentType } from "../types/payrollAdjustment.types";

export function PayrollAdjustmentListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { showError, showSuccess } = useSnackbar();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { currentUser } = useAuthStore();
  const deleteAdjustment = useDeletePayrollAdjustment();

  const [searchText, setSearchText] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const { data, isLoading, isError, error } = usePayrollAdjustments({
    search: searchText || undefined,
    type: typeFilter ? (Number(typeFilter) as AdjustmentType) : undefined,
    pageNumber: page,
    pageSize,
  });

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [adjustmentToDelete, setAdjustmentToDelete] = useState<{
    id: number;
    title: string;
  } | null>(null);

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.payroll.create,
  );
  const canDelete = hasPermission(
    currentUser?.permissions,
    permissions.payroll.delete,
  );

  const adjustments = data?.data?.items ?? [];
  const totalCount = data?.data?.totalCount ?? 0;
  const totalPages = data?.data?.totalPages ?? 1;

  function handleDeleteClick(id: number, title: string) {
    setAdjustmentToDelete({ id, title });
    setDeleteDialogOpen(true);
  }

  function handleDeleteConfirm() {
    if (!adjustmentToDelete) return;

    deleteAdjustment.mutate(adjustmentToDelete.id, {
      onSuccess: (result) => {
        if (result.success) {
          showSuccess(t("adjustment.deleteSuccess"));
        } else {
          showError(result.message || t("adjustment.deleteError"));
        }
        setDeleteDialogOpen(false);
        setAdjustmentToDelete(null);
      },
      onError: () => {
        showError(t("adjustment.deleteError"));
        setDeleteDialogOpen(false);
        setAdjustmentToDelete(null);
      },
    });
  }

  return (
    <Box sx={{ maxWidth: 1400 }}>
      <PageHeader
        title={t("adjustment.title")}
        subtitle={t("adjustment.subtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("adjustment.title") },
        ]}
        actions={
          canCreate ? (
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="outlined"
                onClick={() => navigate("/payroll/adjustments/batch")}
                sx={{ borderColor: "divider", color: "text.secondary" }}
              >
                {t("adjustment.batchCreate")}
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate("/payroll/adjustments/new")}
                startIcon={<Box component="span" sx={{ fontSize: "1.1em" }}>+</Box>}
              >
                {t("adjustment.create")}
              </Button>
            </Box>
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
        <Box
          sx={{
            display: "flex",
            gap: 1.5,
            p: 2.5,
            borderBottom: 1,
            borderColor: "divider",
            flexWrap: "wrap",
          }}
        >
          <TextField
            size="small"
            placeholder={t("adjustment.searchPlaceholder")}
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            sx={{
              minWidth: { xs: "100%", sm: 280 },
              "& .MuiOutlinedInput-root": {
                backgroundColor: "background.default",
              },
            }}
          />
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>{t("adjustment.filterType")}</InputLabel>
            <Select
              value={typeFilter}
              label={t("adjustment.filterType")}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              sx={{ backgroundColor: "background.default" }}
            >
              <MenuItem value="">{t("common.all")}</MenuItem>
              <MenuItem value="1">{t("adjustment.typeBonus")}</MenuItem>
              <MenuItem value="2">{t("adjustment.typeDeduction")}</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {isLoading && <LoadingSkeleton rows={5} columns={6} />}

        {isError && (
          <Box sx={{ p: 3 }}>
            <PageError message={error?.message ?? t("adjustment.loadError")} />
          </Box>
        )}

        {!isLoading && !isError && adjustments.length === 0 && (
          <EmptyState
            title={t("adjustment.noAdjustments")}
            description={t("adjustment.noAdjustmentsDescription")}
            action={
              canCreate ? (
                <Button
                  variant="contained"
                  onClick={() => navigate("/payroll/adjustments/new")}
                >
                  {t("adjustment.create")}
                </Button>
              ) : undefined
            }
          />
        )}

        {!isLoading && !isError && adjustments.length > 0 && (
          <>
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table
                size={isMobile ? "small" : "medium"}
                sx={{ minWidth: { xs: 600, sm: 800 } }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell>{t("adjustment.employee")}</TableCell>
                    <TableCell>{t("adjustment.title")}</TableCell>
                    {!isMobile && (
                      <TableCell>{t("adjustment.type")}</TableCell>
                    )}
                    <TableCell>{t("adjustment.amount")}</TableCell>
                    {!isMobile && (
                      <TableCell>{t("adjustment.period")}</TableCell>
                    )}
                    <TableCell>{t("adjustment.status")}</TableCell>
                    <TableCell sx={{ textAlign: "end" }}>
                      {t("common.actions")}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {adjustments.map((adj) => (
                    <TableRow key={adj.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {adj.employeeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{adj.title}</Typography>
                      </TableCell>
                      {!isMobile && (
                        <TableCell>
                          <Chip
                            label={
                              adj.type === AdjustmentType.Bonus
                                ? t("adjustment.typeBonus")
                                : t("adjustment.typeDeduction")
                            }
                            color={
                              adj.type === AdjustmentType.Bonus
                                ? "success"
                                : "warning"
                            }
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                      )}
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontVariantNumeric: "tabular-nums" }}
                        >
                          {adj.amount.toLocaleString()}
                        </Typography>
                      </TableCell>
                      {!isMobile && (
                        <TableCell>
                          <Typography variant="body2">
                            #{adj.payrollPeriodId}
                          </Typography>
                        </TableCell>
                      )}
                      <TableCell>
                        <Chip
                          label={
                            adj.isApplied
                              ? t("adjustment.applied")
                              : t("adjustment.pending")
                          }
                          color={adj.isApplied ? "success" : "default"}
                          size="small"
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell sx={{ textAlign: "end" }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 0.5,
                          }}
                        >
                          {!adj.isApplied && canDelete && (
                            <Tooltip title={t("common.delete")}>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  handleDeleteClick(adj.id, adj.title)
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
            </TableContainer>

            {totalPages > 1 && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  p: 2,
                }}
              >
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_, newPage) => setPage(newPage)}
                  color="primary"
                />
              </Box>
            )}

            <Box
              sx={{
                px: 2,
                py: 1,
                borderTop: 1,
                borderColor: "divider",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {t("adjustment.showing")} {adjustments.length}{" "}
                {t("adjustment.of")} {totalCount} {t("adjustment.records")}
              </Typography>
            </Box>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={deleteDialogOpen}
        title={t("adjustment.deleteTitle")}
        message={t("adjustment.deleteMessage")}
        itemName={adjustmentToDelete?.title}
        confirmLabel={t("common.delete")}
        confirmColor="error"
        loading={deleteAdjustment.isPending}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setAdjustmentToDelete(null);
        }}
      />
    </Box>
  );
}
