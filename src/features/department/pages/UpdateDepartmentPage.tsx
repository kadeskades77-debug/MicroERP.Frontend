import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { PageError, PageHeader, PageLoading, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useDepartment } from "../hooks/useDepartment";
import { useUpdateDepartment } from "../hooks/useUpdateDepartment";
import type { UpdateDepartmentDto } from "../types/department.types";
import {
  updateDepartmentSchema,
  type UpdateDepartmentFormData,
} from "../schemas/updateDepartmentSchema";

export function UpdateDepartmentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const { id } = useParams<{ id: string }>();
  const departmentId = Number(id);

  const { data, isLoading, isError } = useDepartment(departmentId);
  const updateDepartment = useUpdateDepartment();
  const [serverError, setServerError] = useState("");

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.department.update,
  );

  const department = data?.data;

  const schema = useMemo(() => updateDepartmentSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateDepartmentFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      nameAr: department?.nameAr ?? "",
      nameEn: department?.nameEn ?? "",
    },
    values: department
      ? {
          nameAr: department.nameAr,
          nameEn: department.nameEn,
        }
      : undefined,
  });

  const onSubmit = (data: UpdateDepartmentFormData) => {
    setServerError("");

    const payload: UpdateDepartmentDto = {};

    if (data.nameAr !== undefined && data.nameAr !== "") {
      payload.nameAr = data.nameAr;
    }
    if (data.nameEn !== undefined && data.nameEn !== "") {
      payload.nameEn = data.nameEn;
    }

    if (Object.keys(payload).length === 0) {
      navigate(`/admin/departments/${departmentId}`);
      return;
    }

    updateDepartment.mutate(
      { id: departmentId, data: payload },
      {
        onSuccess: (result) => {
          if (result.success) {
            navigate(`/admin/departments/${departmentId}`);
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          const msg = t("department.updateError");
          setServerError(msg);
          showError(msg);
        },
      },
    );
  };

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !department) {
    return <PageError message={t("department.loadError")} />;
  }

  if (!canUpdate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("department.editTitle")}
          subtitle={t("department.editSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("department.title"), to: "/admin/departments" },
            { label: department.nameEn, to: `/admin/departments/${departmentId}` },
            { label: t("department.editTitle") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("department.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
              {t("department.noPermissionToUpdate")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate(`/admin/departments/${departmentId}`)}
            >
              {t("department.back")}
            </Button>
          </Box>
        </SectionCard>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900 }}>
      <PageHeader
        title={t("department.editTitle")}
        subtitle={t("department.editSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("department.title"), to: "/admin/departments" },
          { label: department.nameEn, to: `/admin/departments/${departmentId}` },
          { label: t("department.editTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(`/admin/departments/${departmentId}`)}
            disabled={isSubmitting}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
            {serverError}
          </Alert>
        )}

        <SectionCard
          title={t("department.departmentInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("department.nameAr")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.nameAr}
                helperText={errors.nameAr?.message}
                {...register("nameAr")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("department.nameEn")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.nameEn}
                helperText={errors.nameEn?.message}
                {...register("nameEn")}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 1.5,
            mt: 3,
          }}
        >
          <Button
            variant="outlined"
            onClick={() => navigate(`/admin/departments/${departmentId}`)}
            disabled={isSubmitting}
            sx={{ borderColor: "divider", color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting}
            sx={{ minWidth: 140 }}
          >
            {isSubmitting ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("common.save")
            )}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
