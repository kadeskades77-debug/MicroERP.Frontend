import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  InputLabel,
  MenuItem,
  Select,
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
import { useCreatePosition } from "../hooks/useCreatePosition";
import {
  createPositionSchema,
  type CreatePositionFormData,
} from "../schemas/createPositionSchema";
import { PositionAssignmentType } from "../types/position.types";

export function CreatePositionPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const createPosition = useCreatePosition();
  const [serverError, setServerError] = useState("");

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.employee.create,
  );

  const schema = useMemo(() => createPositionSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreatePositionFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: "",
      nameAr: "",
      nameEn: "",
      assignmentType: PositionAssignmentType.Multiple,
      description: "",
    },
  });

  const onSubmit = (data: CreatePositionFormData) => {
    setServerError("");

    createPosition.mutate(
      {
        ...data,
        description: data.description || undefined,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            navigate("/positions");
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          const msg = t("position.createError");
          setServerError(msg);
          showError(msg);
        },
      },
    );
  };

  if (!canCreate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("position.createTitle")}
          subtitle={t("position.createSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("position.title"), to: "/positions" },
            { label: t("position.createTitle") },
          ]}
        />
        <SectionCard>
          <Box sx={{ py: 6, textAlign: "center" }}>
            <Typography variant="h6" sx={{ color: "text.secondary", mb: 1 }}>
              {t("position.accessDenied")}
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "text.secondary", mb: 3 }}
            >
              {t("position.noPermissionToCreate")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate("/positions")}
            >
              {t("position.back")}
            </Button>
          </Box>
        </SectionCard>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 900 }}>
      <PageHeader
        title={t("position.createTitle")}
        subtitle={t("position.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("position.title"), to: "/positions" },
          { label: t("position.createTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/positions")}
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
          title={t("position.positionInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("position.code")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.code}
                helperText={errors.code?.message}
                {...register("code")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("position.nameEn")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.nameEn}
                helperText={errors.nameEn?.message}
                {...register("nameEn")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("position.nameAr")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.nameAr}
                helperText={errors.nameAr?.message}
                {...register("nameAr")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl
                fullWidth
                error={!!errors.assignmentType}
                disabled={isSubmitting}
              >
                <InputLabel>{t("position.assignmentType")}</InputLabel>
                <Select
                  label={t("position.assignmentType")}
                  defaultValue={PositionAssignmentType.Multiple}
                  {...register("assignmentType")}
                >
                  <MenuItem value={PositionAssignmentType.Multiple}>
                    {t("position.assignmentTypeMultiple")}
                  </MenuItem>
                  <MenuItem
                    value={PositionAssignmentType.SinglePerDepartment}
                  >
                    {t("position.assignmentTypeSinglePerDepartment")}
                  </MenuItem>
                  <MenuItem
                    value={PositionAssignmentType.SingleCompanyWide}
                  >
                    {t("position.assignmentTypeSingleCompanyWide")}
                  </MenuItem>
                </Select>
                {errors.assignmentType && (
                  <FormHelperText>
                    {errors.assignmentType.message}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("position.description")}
                fullWidth
                multiline
                rows={3}
                disabled={isSubmitting}
                error={!!errors.description}
                helperText={errors.description?.message}
                {...register("description")}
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
            onClick={() => navigate("/positions")}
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
