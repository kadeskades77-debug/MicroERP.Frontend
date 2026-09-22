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
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { PageHeader, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useCreateDepartment } from "../hooks/useCreateDepartment";
import {
  createDepartmentSchema,
  type CreateDepartmentFormData,
} from "../schemas/createDepartmentSchema";

export function CreateDepartmentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const createDepartment = useCreateDepartment();
  const [serverError, setServerError] = useState("");

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.department.create,
  );

  const schema = useMemo(() => createDepartmentSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateDepartmentFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      nameAr: "",
      nameEn: "",
    },
  });

  const onSubmit = (data: CreateDepartmentFormData) => {
    setServerError("");

    createDepartment.mutate(data, {
      onSuccess: (result) => {
        if (result.success) {
          navigate("/admin/departments");
        } else {
          setServerError(result.message);
        }
      },
      onError: () => {
        const msg = t("department.createError");
        setServerError(msg);
        showError(msg);
      },
    });
  };

  if (!canCreate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("department.createTitle")}
          subtitle={t("department.createSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("department.title"), to: "/admin/departments" },
            { label: t("department.createTitle") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("department.accessDenied")}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
              {t("department.noPermissionToCreate")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate("/admin/departments")}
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
        title={t("department.createTitle")}
        subtitle={t("department.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("department.title"), to: "/admin/departments" },
          { label: t("department.createTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/admin/departments")}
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
            onClick={() => navigate("/admin/departments")}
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
