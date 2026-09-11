import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid,
  TextField,
} from "@mui/material";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import { PageError, PageHeader, PageLoading, SectionCard } from "../../../components";
import { useEmployee } from "../hooks/useEmployee";
import { useUpdateEmployee } from "../hooks/useUpdateEmployee";
import type { UpdateEmployeeDto } from "../types/employee.types";
import {
  updateEmployeeSchema,
  type UpdateEmployeeFormData,
} from "../schemas/updateEmployeeSchema";

export function UpdateEmployeePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const employeeId = Number(id);

  const { data, isLoading, isError } = useEmployee(employeeId);
  const updateEmployee = useUpdateEmployee();
  const [serverError, setServerError] = useState("");

  const employee = data?.data;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateEmployeeFormData>({
    resolver: zodResolver(updateEmployeeSchema),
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

  const onSubmit = (data: UpdateEmployeeFormData) => {
    setServerError("");

    const payload: UpdateEmployeeDto = {};

    if (data.fullName !== undefined && data.fullName !== "") {
      payload.fullName = data.fullName;
    }
    if (data.email !== undefined && data.email !== "") {
      payload.email = data.email;
    }
    if (data.phone !== undefined && data.phone !== "") {
      payload.phone = data.phone;
    }

    if (Object.keys(payload).length === 0) {
      navigate(`/employees/${employeeId}`);
      return;
    }

    updateEmployee.mutate(
      { id: employeeId, data: payload },
      {
        onSuccess: (result) => {
          if (result.success) {
            navigate(`/employees/${employeeId}`);
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          setServerError(t("employee.updateError"));
        },
      },
    );
  };

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !employee) {
    return <PageError message={t("employee.loadError")} />;
  }

  return (
    <Box sx={{ maxWidth: 900 }}>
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
          title={t("employee.contactInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("employee.fullName")}
                fullWidth
                disabled={isSubmitting}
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
                disabled={isSubmitting}
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register("email")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("employee.phone")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.phone}
                helperText={errors.phone?.message}
                {...register("phone")}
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
            onClick={() => navigate(`/employees/${employeeId}`)}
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
