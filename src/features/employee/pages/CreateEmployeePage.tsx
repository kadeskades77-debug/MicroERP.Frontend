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
import { useNavigate } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import { PageHeader, SectionCard } from "../../../components";
import { useCreateEmployee } from "../hooks/useCreateEmployee";
import {
  createEmployeeSchema,
  type CreateEmployeeFormData,
} from "../schemas/createEmployeeSchema";

export function CreateEmployeePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const createEmployee = useCreateEmployee();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateEmployeeFormData>({
    resolver: zodResolver(createEmployeeSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      salary: 0,
      departmentId: 0,
    },
  });

  const onSubmit = (data: CreateEmployeeFormData) => {
    setServerError("");

    createEmployee.mutate(data, {
      onSuccess: (result) => {
        if (result.success) {
          navigate("/employees");
        } else {
          setServerError(result.message);
        }
      },
      onError: () => {
        setServerError(t("employee.createError"));
      },
    });
  };

  return (
    <Box sx={{ maxWidth: 900 }}>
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
          title={t("employee.employeeInformation")}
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
          </Grid>
        </SectionCard>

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

        <SectionCard
          title={t("employee.employmentInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("employee.departmentId")}
                type="number"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.departmentId}
                helperText={errors.departmentId?.message}
                {...register("departmentId", {
                  valueAsNumber: true,
                })}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("employee.salary")}
                type="number"
                fullWidth
                disabled={isSubmitting}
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
