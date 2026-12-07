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
import { useLayoutEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";

import { permissions, useHasPermission } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, ConfirmDialog, FormError, PageError, PageHeader, PageLoading, PageShell, SectionCard } from "../../../components";
import { getApiErrorMessage } from "../../../services/api/apiError";
import { EmployeePhotoField } from "../components/EmployeePhotoField";
import { useDeleteEmployeeProfilePhoto } from "../hooks/useDeleteEmployeeProfilePhoto";
import { useEmployee } from "../hooks/useEmployee";
import { useEmployeeProfilePhoto } from "../hooks/useEmployeeProfilePhoto";
import { useUpdateEmployee } from "../hooks/useUpdateEmployee";
import { useUploadEmployeeProfilePhoto } from "../hooks/useUploadEmployeeProfilePhoto";
import type { UpdateEmployeeDto } from "../types/employee.types";
import {
  updateEmployeeSchema,
  type UpdateEmployeeFormData,
} from "../schemas/updateEmployeeSchemaI18n";

export function UpdateEmployeePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const employeeId = Number(id);

  const { data, isLoading, isError } = useEmployee(employeeId);
  const updateEmployee = useUpdateEmployee();
  const uploadPhoto = useUploadEmployeeProfilePhoto();
  const deletePhoto = useDeleteEmployeeProfilePhoto();
  const { showSuccess, showError } = useSnackbar();
  const [serverError, setServerError] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);
  const canUpdate = useHasPermission(permissions.employee.update);

  const employee = data?.data;

  const { data: photoBlob } = useEmployeeProfilePhoto(employeeId);
  const [currentPhotoUrl, setCurrentPhotoUrl] = useState<string | null>(
    null,
  );

  // Object URLs are an external browser resource: they must be created
  // after commit and revoked when the blob changes or on unmount.
  useLayoutEffect(() => {
    if (!photoBlob) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCurrentPhotoUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(photoBlob);
    setCurrentPhotoUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [photoBlob]);

  const schema = useMemo(() => updateEmployeeSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateEmployeeFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: employee?.fullName ?? "",
      email: employee?.email ?? "",
      phone: employee?.phone ?? "",
    },
    values: employee
      ? {
          fullName: employee.fullName,
          email: employee.email ?? "",
          phone: employee.phone,
        }
      : undefined,
  });

  const isBusy = isSubmitting || updateEmployee.isPending;
  const photoBusy = uploadPhoto.isPending;

  const handlePhotoChange = (file: File | null) => {
    setPhoto(file);
    setPhotoFailed(false);
  };

  const startPhotoUpload = () => {
    if (!photo) return;

    setPhotoFailed(false);

    uploadPhoto.mutate(
      { id: employeeId, file: photo },
      {
        onSuccess: (result) => {
          if (result.success) {
            setPhoto(null);
            showSuccess(
              result.message ||
                t("employee.profilePhoto.uploadSuccess"),
            );
            navigate(`/employees/${employeeId}`);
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

  const handleRemoveConfirm = () => {
    if (deletePhoto.isPending) return;

    deletePhoto.mutate(employeeId, {
      onSuccess: (result) => {
        if (result.success) {
          setConfirmRemoveOpen(false);
          showSuccess(
            result.message ||
              t("employee.profilePhoto.removeSuccess"),
          );
        } else {
          showError(
            result.message ||
              t("employee.profilePhoto.removeError"),
          );
        }
      },
      onError: (error) => {
        showError(
          getApiErrorMessage(
            error,
            t("employee.profilePhoto.removeError"),
          ),
        );
      },
    });
  };

  const onSubmit = (data: UpdateEmployeeFormData) => {
    if (isBusy || photoBusy) return;

    setServerError("");

    const payload: UpdateEmployeeDto = {};

    if (data.fullName !== undefined && data.fullName !== "") {
      payload.fullName = data.fullName;
    }
    if (data.email !== undefined && data.email.trim() !== "") {
      payload.email = data.email.trim();
    }
    if (data.phone !== undefined && data.phone !== "") {
      payload.phone = data.phone;
    }

    if (Object.keys(payload).length === 0) {
      if (photo) {
        startPhotoUpload();
      } else {
        navigate(`/employees/${employeeId}`);
      }
      return;
    }

    updateEmployee.mutate(
      { id: employeeId, data: payload },
      {
        onSuccess: (result) => {
          if (result.success) {
            if (photo) {
              startPhotoUpload();
            } else {
              navigate(`/employees/${employeeId}`);
            }
          } else {
            setServerError(result.message);
          }
        },
        onError: (error) => {
          setServerError(
            getApiErrorMessage(error, t("employee.updateError")),
          );
        },
      },
    );
  };

  if (!canUpdate) {
    return (
      <PageShell width="form">
        <PageHeader
          title={t("employee.editTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            { label: t("employee.title"), to: "/employees" },
            { label: t("employee.editTitle") },
          ]}
        />
        <AccessDenied />
      </PageShell>
    );
  }

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !employee) {
    return <PageError message={t("employee.loadError")} />;
  }

  return (
    <PageShell width="form">
      <PageHeader
        title={t("employee.editTitle")}
        subtitle={t("employee.editSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("employee.title"), to: "/employees" },
          { label: employee.fullName, to: `/employees/${employeeId}` },
          { label: t("employee.editTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(`/employees/${employeeId}`)}
            disabled={isBusy}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <FormError message={serverError} />}

        {photoFailed && photo && (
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
                onClick={startPhotoUpload}
              >
                {photoBusy
                  ? t("employee.profilePhoto.uploading")
                  : t("employee.profilePhoto.upload")}
              </Button>
            </Box>
          </Alert>
        )}

        <SectionCard
          title={t("employee.contactInformation")}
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
          title={t("employee.profilePhoto.title")}
          sx={{ mb: 3 }}
        >
          <EmployeePhotoField
            value={photo}
            onChange={handlePhotoChange}
            currentPhotoUrl={currentPhotoUrl}
            fullName={employee.fullName}
            disabled={isBusy}
            uploading={photoBusy}
            onRemove={() => setConfirmRemoveOpen(true)}
            removing={deletePhoto.isPending}
          />
        </SectionCard>

        <ConfirmDialog
          open={confirmRemoveOpen}
          title={t("employee.profilePhoto.confirmRemoveTitle")}
          message={t("employee.profilePhoto.confirmRemoveMessage")}
          itemName={employee.fullName}
          confirmLabel={t("employee.profilePhoto.remove")}
          confirmColor="error"
          loading={deletePhoto.isPending}
          onConfirm={handleRemoveConfirm}
          onCancel={() => {
            if (!deletePhoto.isPending) setConfirmRemoveOpen(false);
          }}
        />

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
            onClick={() => navigate(`/employees/${employeeId}`)}
            disabled={isBusy}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isBusy || photoBusy}
            sx={{ minWidth: 140 }}
          >
            {isBusy || photoBusy ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("common.save")
            )}
          </Button>
        </Box>
      </Box>
    </PageShell>
  );
}
