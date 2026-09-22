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
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import {
  PageError,
  PageHeader,
  PageLoading,
  SectionCard,
} from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { usePosition } from "../hooks/usePosition";
import { useUpdatePosition } from "../hooks/useUpdatePosition";
import type { UpdatePositionDto } from "../types/position.types";
import { PositionAssignmentType } from "../types/position.types";
import {
  updatePositionSchema,
  type UpdatePositionFormData,
} from "../schemas/updatePositionSchema";

export function UpdatePositionPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError } = useSnackbar();
  const { currentUser } = useAuthStore();
  const { id } = useParams<{ id: string }>();
  const positionId = Number(id);

  const { data, isLoading, isError } = usePosition(positionId);
  const updatePosition = useUpdatePosition();
  const [serverError, setServerError] = useState("");

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.employee.update,
  );

  const position = data?.data;

  const schema = useMemo(() => updatePositionSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePositionFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: position?.code ?? "",
      nameAr: position?.nameAr ?? "",
      nameEn: position?.nameEn ?? "",
      assignmentType: position?.assignmentType ?? PositionAssignmentType.Multiple,
      description: position?.description ?? "",
    },
    values: position
      ? {
          code: position.code,
          nameAr: position.nameAr,
          nameEn: position.nameEn,
          assignmentType: position.assignmentType,
          description: position.description ?? "",
        }
      : undefined,
  });

  const onSubmit = (data: UpdatePositionFormData) => {
    setServerError("");

    const payload: UpdatePositionDto = {};

    if (data.code !== undefined && data.code !== "") {
      payload.code = data.code;
    }
    if (data.nameAr !== undefined && data.nameAr !== "") {
      payload.nameAr = data.nameAr;
    }
    if (data.nameEn !== undefined && data.nameEn !== "") {
      payload.nameEn = data.nameEn;
    }
    if (data.assignmentType !== undefined) {
      payload.assignmentType = data.assignmentType;
    }
    if (data.description !== undefined) {
      payload.description = data.description || undefined;
    }

    if (Object.keys(payload).length === 0) {
      navigate(`/positions/${positionId}`);
      return;
    }

    updatePosition.mutate(
      { id: positionId, data: payload },
      {
        onSuccess: (result) => {
          if (result.success) {
            navigate(`/positions/${positionId}`);
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          const msg = t("position.updateError");
          setServerError(msg);
          showError(msg);
        },
      },
    );
  };

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !position) {
    return <PageError message={t("position.loadError")} />;
  }

  if (!canUpdate) {
    return (
      <Box sx={{ maxWidth: 900 }}>
        <PageHeader
          title={t("position.editTitle")}
          subtitle={t("position.editSubtitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("position.title"), to: "/positions" },
            {
              label: position.nameEn,
              to: `/positions/${positionId}`,
            },
            { label: t("position.editTitle") },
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
              {t("position.noPermissionToUpdate")}
            </Typography>
            <Button
              variant="contained"
              onClick={() => navigate(`/positions/${positionId}`)}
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
        title={t("position.editTitle")}
        subtitle={t("position.editSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("position.title"), to: "/positions" },
          {
            label: position.nameEn,
            to: `/positions/${positionId}`,
          },
          { label: t("position.editTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(`/positions/${positionId}`)}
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

        <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
          {t("position.assignmentTypeChangeWarning")}
        </Alert>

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
            onClick={() => navigate(`/positions/${positionId}`)}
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
