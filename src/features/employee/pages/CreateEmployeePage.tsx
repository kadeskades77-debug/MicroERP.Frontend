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
import { Controller, useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { permissions, useHasPermission } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, FormError, PageHeader, PageShell, SectionCard } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { EmployeePhotoField } from "../components/EmployeePhotoField";
import { useCreateEmployee } from "../hooks/useCreateEmployee";
import { useDepartmentLookup } from "../hooks/useDepartmentLookup";
import { useUploadEmployeeProfilePhoto } from "../hooks/useUploadEmployeeProfilePhoto";
import {
  createEmployeeSchema,
  type CreateEmployeeFormData,
} from "../schemas/createEmployeeSchemaI18n";
import {
  getLocalizedName,
  type CreateEmployeeDto,
  type CreateEmployeeResultDto,
} from "../types/employee.types";

export function CreateEmployeePage() {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const { showSuccess, showError } = useSnackbar();
  const createEmployee = useCreateEmployee();
  const uploadPhoto = useUploadEmployeeProfilePhoto();
  const [serverError, setServerError] = useState("");
  const canCreate = useHasPermission(permissions.employee.create);
  const canUploadPhoto = useHasPermission(permissions.employee.update);
  const [createdCredentials, setCreatedCredentials] =
    useState<CreateEmployeeResultDto | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoFailed, setPhotoFailed] = useState(false);

  const {
    data: departmentLookupData,
    isLoading: departmentsLoading,
    isError: departmentsError,
  } = useDepartmentLookup();
  const departments = departmentLookupData?.data ?? [];

  const schema = useMemo(() => createEmployeeSchema(t), [t]);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateEmployeeFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      salary: 0,
      departmentId: 0,
    },
  });

  const isBusy = isSubmitting || createEmployee.isPending;
  const photoBusy = uploadPhoto.isPending;
  const fullName = useWatch({ control, name: "fullName" });

  const handlePhotoChange = (file: File | null) => {
    setPhoto(file);
    setPhotoFailed(false);
  };

  const startPhotoUpload = (employeeId: number, file: File) => {
    setPhotoFailed(false);

    uploadPhoto.mutate(
      { id: employeeId, file },
      {
        onSuccess: (result) => {
          if (result.success) {
            setPhoto(null);
            showSuccess(
              result.message ||
                t("employee.profilePhoto.uploadSuccess"),
            );
          } else {
            setPhotoFailed(true);
            showError(
              result.message ||
                t("employee.profilePhoto.uploadError"),
            );
          }
        },
        onError: (error) => {
          setPhotoFailed(true);
          showError(
            getApiErrorMessage(
              error,
              t("employee.profilePhoto.uploadError"),
            ),
          );
        },
      },
    );
  };

  const onSubmit = (data: CreateEmployeeFormData) => {
    if (isBusy || photoBusy || createdCredentials) return;

    setServerError("");

    const email = data.email?.trim();
    const payload: CreateEmployeeDto = {
      fullName: data.fullName,
      phone: data.phone,
      salary: data.salary,
      departmentId: data.departmentId,
      ...(email ? { email } : {}),
    };

    createEmployee.mutate(payload, {
      onSuccess: (result) => {
        if (result.success && result.data) {
          setCreatedCredentials(result.data);
          showSuccess(t("employee.createSuccess"));

          if (photo) {
            startPhotoUpload(result.data.employeeId, photo);
          }
        } else {
          setServerError(result.message);
        }
      },
      onError: (error) => {
        setServerError(
          getApiErrorMessage(error, t("employee.createError")),
        );
      },
    });
  };

  if (!canCreate) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("employee.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("employee.title"), to: "/employees" },
            { label: t("employee.createTitle") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  return (
    <PageShell width="form">
      <PageHeader
        title={t("employee.createTitle")}
        subtitle={t("employee.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("employee.title"), to: "/employees" },
          { label: t("employee.createTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/employees")}
            disabled={isBusy}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <FormError message={serverError} />}

        {createdCredentials && (
          <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
            <Typography variant="body2" sx={{ mb: 1.5 }}>
              {t("employee.credentialsNotice")}
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography
                  variant="caption"
                  sx={{ display: "block", mb: 0.5 }}
                  color="text.secondary"
                >
                  {t("employee.userName")}
                </Typography>
                <TextField
                  size="small"
                  fullWidth
                  aria-label={t("employee.userName")}
                  value={createdCredentials.userName}
                  slotProps={{ input: { readOnly: true } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography
                  variant="caption"
                  sx={{ display: "block", mb: 0.5 }}
                  color="text.secondary"
                >
                  {t("employee.generatedPassword")}
                </Typography>
                <TextField
                  size="small"
                  fullWidth
                  aria-label={t("employee.generatedPassword")}
                  value={createdCredentials.generatedPassword}
                  slotProps={{ input: { readOnly: true } }}
                />
              </Grid>
            </Grid>
          </Alert>
        )}

        {createdCredentials && photoFailed && photo && (
          <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1.5,
              }}
            >
              <Typography variant="body2">
                {t("employee.profilePhoto.uploadError")}
              </Typography>
              <Button
                size="small"
                variant="outlined"
                disabled={photoBusy}
                onClick={() =>
                  startPhotoUpload(createdCredentials.employeeId, photo)
                }
              >
                {photoBusy
                  ? t("employee.profilePhoto.uploading")
                  : t("employee.profilePhoto.upload")}
              </Button>
            </Box>
          </Alert>
        )}

        <SectionCard
          title={t("employee.employeeInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("employee.fullName")}
                fullWidth
                disabled={isBusy}
                error={!!errors.fullName}
                helperText={errors.fullName?.message}
                {...register("fullName")}
              />
            </Grid>
          </Grid>
        </SectionCard>

        {canUploadPhoto && (
          <SectionCard
            title={t("employee.profilePhoto.title")}
            sx={{ mb: 3 }}
          >
            <EmployeePhotoField
              value={photo}
              onChange={handlePhotoChange}
              fullName={fullName}
              disabled={isBusy || !!createdCredentials}
              uploading={photoBusy}
            />
          </SectionCard>
        )}

        <SectionCard
          title={t("employee.contactInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("employee.email")}
                type="email"
                fullWidth
                disabled={isBusy}
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register("email")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("employee.phone")}
                fullWidth
                disabled={isBusy}
                error={!!errors.phone}
                helperText={errors.phone?.message}
                {...register("phone")}
              />
            </Grid>
          </Grid>
        </SectionCard>

        <SectionCard
          title={t("employee.employmentInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Controller
                control={control}
                name="departmentId"
                render={({ field, fieldState }) => (
                  <FormControl
                    fullWidth
                    disabled={isBusy || departmentsLoading}
                    error={!!fieldState.error || departmentsError}
                  >
                    <InputLabel id="create-employee-department-label">
                      {t("employee.department")}
                    </InputLabel>
                    <Select
                      labelId="create-employee-department-label"
                      value={field.value}
                      label={t("employee.department")}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    >
                      <MenuItem value={0} disabled>
                        <em>{t("employee.selectDepartment")}</em>
                      </MenuItem>
                      {departments.map((department) => (
                        <MenuItem
                          key={department.value}
                          value={Number(department.value)}
                        >
                          {getLocalizedName(department, language)}
                        </MenuItem>
                      ))}
                    </Select>
                    <FormHelperText>
                      {fieldState.error?.message ??
                        (departmentsError ? t("employee.loadError") : "")}
                    </FormHelperText>
                  </FormControl>
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("employee.salary")}
                type="number"
                fullWidth
                disabled={isBusy}
                error={!!errors.salary}
                helperText={errors.salary?.message}
                {...register("salary", { valueAsNumber: true })}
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
            onClick={() => navigate("/employees")}
            disabled={isBusy}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          {createdCredentials ? (
            <Button
              variant="contained"
              onClick={() => navigate("/employees")}
              disabled={photoBusy}
              sx={{ minWidth: 140 }}
            >
              {photoBusy ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                t("common.done")
              )}
            </Button>
          ) : (
            <Button
              type="submit"
              variant="contained"
              disabled={isBusy}
              sx={{ minWidth: 140 }}
            >
              {isBusy ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                t("common.save")
              )}
            </Button>
          )}
        </Box>
      </Box>
    </PageShell>
  );
}
