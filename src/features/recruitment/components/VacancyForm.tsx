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
} from "@mui/material";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { SectionCard } from "../../../components";
import { useDepartmentLookup } from "../../employee/hooks/useDepartmentLookup";
import { useEmployeeLookup } from "../../employee/hooks/useEmployeeLookup";
import { usePositionLookup } from "../../employee/hooks/usePositionLookup";
import { EMPLOYMENT_TYPE_OPTIONS } from "../constants/recruitmentConstants";
import {
  useCreateJobVacancy,
  useUpdateJobVacancy,
} from "../hooks/useVacancies";
import {
  createVacancySchema,
  vacancyFormToCreatePayload,
  vacancyFormToUpdatePayload,
  type CreateVacancyFormData,
} from "../schemas/vacancySchemas";
import type { JobVacancyDto } from "../types/vacancy.types";
import { EmploymentType } from "../types/recruitment.enums";
import { focusFirstFormError } from "../utils/form";

interface VacancyFormProps {
  /** When provided the form updates this vacancy instead of creating. */
  vacancy?: JobVacancyDto | null;
}

export function VacancyForm({ vacancy }: VacancyFormProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showSuccess } = useSnackbar();
  const createVacancy = useCreateJobVacancy();
  const updateVacancy = useUpdateJobVacancy();
  const { data: departmentLookupData } = useDepartmentLookup();
  const { data: positionLookupData } = usePositionLookup();
  const { data: employeeLookupData } = useEmployeeLookup();
  const [serverError, setServerError] = useState("");

  const isEdit = vacancy != null;
  const departmentOptions = departmentLookupData?.data ?? [];
  const positionOptions = positionLookupData?.data ?? [];
  const employeeOptions = employeeLookupData?.data ?? [];
  const schema = useMemo(() => createVacancySchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateVacancyFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: vacancy?.code ?? "",
      titleEn: vacancy?.titleEn ?? "",
      titleAr: vacancy?.titleAr ?? "",
      employmentType: vacancy?.employmentType ?? EmploymentType.FullTime,
      numberOfOpenings: vacancy?.numberOfOpenings ?? 1,
      departmentId: vacancy?.departmentId ?? 0,
      positionId: vacancy?.positionId ?? 0,
      location: vacancy?.location ?? "",
      expiresOn: vacancy?.expiresOn ? vacancy.expiresOn.slice(0, 10) : "",
      notes: vacancy?.notes ?? "",
      hiringManagerEmployeeId: vacancy?.hiringManagerEmployeeId ?? null,
      recruiterEmployeeId: vacancy?.recruiterEmployeeId ?? null,
      salaryMin: vacancy?.minSalary ?? null,
      salaryMax: vacancy?.maxSalary ?? null,
      descriptionEn: vacancy?.descriptionEn ?? "",
      descriptionAr: vacancy?.descriptionAr ?? "",
      requirements: vacancy?.requirements ?? "",
    },
  });

  const watchedEmploymentType = useWatch({ control, name: "employmentType" });
  const watchedDepartmentId = useWatch({ control, name: "departmentId" });
  const watchedPositionId = useWatch({ control, name: "positionId" });
  const watchedHiringManagerEmployeeId = useWatch({
    control,
    name: "hiringManagerEmployeeId",
  });
  const watchedRecruiterEmployeeId = useWatch({
    control,
    name: "recruiterEmployeeId",
  });

  function onSubmit(data: CreateVacancyFormData) {
    setServerError("");

    if (isEdit && vacancy) {
      updateVacancy.mutate(
        { id: vacancy.id, dto: vacancyFormToUpdatePayload(data) },
        {
          onSuccess: (result) => {
            if (result.success) {
              showSuccess(t("recruitment.common.saveSuccess"));
              navigate(`/recruitment/vacancies/${vacancy.id}`);
            } else {
              setServerError(result.message || t("recruitment.common.saveError"));
            }
          },
          onError: () => setServerError(t("recruitment.common.saveError")),
        },
      );
      return;
    }

    createVacancy.mutate(vacancyFormToCreatePayload(data), {
      onSuccess: (result) => {
        if (result.success && result.data) {
          showSuccess(t("recruitment.common.saveSuccess"));
          navigate(`/recruitment/vacancies/${result.data.id}`);
        } else {
          setServerError(result.message || t("recruitment.common.saveError"));
        }
      },
      onError: () => setServerError(t("recruitment.common.saveError")),
    });
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit, focusFirstFormError)}
      noValidate
    >
      {serverError && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {serverError}
        </Alert>
      )}

      <SectionCard
        title={t("recruitment.vacancies.sectionBasic")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.vacancies.code")}
              fullWidth
              disabled={isSubmitting}
              error={!!errors.code}
              helperText={errors.code?.message}
              {...register("code")}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl
              fullWidth
              error={!!errors.employmentType}
              disabled={isSubmitting}
            >
              <InputLabel>{t("recruitment.vacancies.employmentType")}</InputLabel>
              <Select
                label={t("recruitment.vacancies.employmentType")}
                value={watchedEmploymentType}
                onChange={(event) =>
                  setValue("employmentType", Number(event.target.value), {
                    shouldValidate: true,
                  })
                }
              >
                {EMPLOYMENT_TYPE_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {t(option.labelKey)}
                  </MenuItem>
                ))}
              </Select>
              {errors.employmentType && (
                <FormHelperText>
                  {errors.employmentType.message}
                </FormHelperText>
              )}
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.vacancies.titleEn")}
              fullWidth
              disabled={isSubmitting}
              error={!!errors.titleEn}
              helperText={errors.titleEn?.message}
              {...register("titleEn")}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.vacancies.titleAr")}
              fullWidth
              disabled={isSubmitting}
              error={!!errors.titleAr}
              helperText={errors.titleAr?.message}
              {...register("titleAr")}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.vacancies.numberOfOpenings")}
              type="number"
              fullWidth
              disabled={isSubmitting}
              error={!!errors.numberOfOpenings}
              helperText={errors.numberOfOpenings?.message}
              slotProps={{ htmlInput: { min: 1 } }}
              {...register("numberOfOpenings", {
                setValueAs: (value) =>
                  value === "" ? NaN : Number(value),
              })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.vacancies.location")}
              fullWidth
              disabled={isSubmitting}
              error={!!errors.location}
              helperText={errors.location?.message}
              {...register("location")}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.vacancies.expiresOn")}
              type="date"
              fullWidth
              disabled={isSubmitting}
              error={!!errors.expiresOn}
              helperText={errors.expiresOn?.message}
              slotProps={{ inputLabel: { shrink: true } }}
              {...register("expiresOn")}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label={t("recruitment.vacancies.notes")}
              fullWidth
              multiline
              minRows={2}
              disabled={isSubmitting}
              error={!!errors.notes}
              helperText={errors.notes?.message}
              {...register("notes")}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("recruitment.vacancies.sectionOrganization")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl
              fullWidth
              error={!!errors.departmentId}
              disabled={isSubmitting}
            >
              <InputLabel>{t("recruitment.vacancies.department")}</InputLabel>
              <Select
                label={t("recruitment.vacancies.department")}
                value={watchedDepartmentId}
                onChange={(event) =>
                  setValue("departmentId", Number(event.target.value), {
                    shouldValidate: true,
                  })
                }
              >
                <MenuItem value={0} disabled>
                  {t("recruitment.vacancies.selectDepartment")}
                </MenuItem>
                {departmentOptions.map((option) => (
                  <MenuItem key={option.value} value={Number(option.value)}>
                    {option.text}
                  </MenuItem>
                ))}
              </Select>
              {errors.departmentId && (
                <FormHelperText>
                  {errors.departmentId.message}
                </FormHelperText>
              )}
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl
              fullWidth
              error={!!errors.positionId}
              disabled={isSubmitting}
            >
              <InputLabel>{t("recruitment.vacancies.position")}</InputLabel>
              <Select
                label={t("recruitment.vacancies.position")}
                value={watchedPositionId}
                onChange={(event) =>
                  setValue("positionId", Number(event.target.value), {
                    shouldValidate: true,
                  })
                }
              >
                <MenuItem value={0} disabled>
                  {t("recruitment.vacancies.selectPosition")}
                </MenuItem>
                {positionOptions.map((option) => (
                  <MenuItem key={option.value} value={Number(option.value)}>
                    {option.text}
                  </MenuItem>
                ))}
              </Select>
              {errors.positionId && (
                <FormHelperText>
                  {errors.positionId.message}
                </FormHelperText>
              )}
            </FormControl>
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("recruitment.vacancies.sectionStaffing")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth disabled={isSubmitting}>
              <InputLabel>{t("recruitment.vacancies.hiringManager")}</InputLabel>
              <Select
                label={t("recruitment.vacancies.hiringManager")}
                value={
                  watchedHiringManagerEmployeeId != null
                    ? String(watchedHiringManagerEmployeeId)
                    : ""
                }
                onChange={(event) =>
                  setValue(
                    "hiringManagerEmployeeId",
                    event.target.value === ""
                      ? null
                      : Number(event.target.value),
                    { shouldValidate: true },
                  )
                }
              >
                <MenuItem value="">
                  {t("recruitment.vacancies.selectEmployee")}
                </MenuItem>
                {employeeOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.text}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth disabled={isSubmitting}>
              <InputLabel>{t("recruitment.vacancies.recruiter")}</InputLabel>
              <Select
                label={t("recruitment.vacancies.recruiter")}
                value={
                  watchedRecruiterEmployeeId != null
                    ? String(watchedRecruiterEmployeeId)
                    : ""
                }
                onChange={(event) =>
                  setValue(
                    "recruiterEmployeeId",
                    event.target.value === ""
                      ? null
                      : Number(event.target.value),
                    { shouldValidate: true },
                  )
                }
              >
                <MenuItem value="">
                  {t("recruitment.vacancies.selectEmployee")}
                </MenuItem>
                {employeeOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.text}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("recruitment.vacancies.sectionSalary")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.vacancies.salaryMin")}
              type="number"
              fullWidth
              disabled={isSubmitting}
              error={!!errors.salaryMin}
              helperText={errors.salaryMin?.message}
              slotProps={{
                htmlInput: { min: 0, step: "0.01" },
                inputLabel: { shrink: true },
              }}
              {...register("salaryMin", {
                setValueAs: (value) =>
                  value === "" || value === null
                    ? null
                    : Number(value),
              })}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.vacancies.salaryMax")}
              type="number"
              fullWidth
              disabled={isSubmitting}
              error={!!errors.salaryMax}
              helperText={errors.salaryMax?.message}
              slotProps={{
                htmlInput: { min: 0, step: "0.01" },
                inputLabel: { shrink: true },
              }}
              {...register("salaryMax", {
                setValueAs: (value) =>
                  value === "" || value === null
                    ? null
                    : Number(value),
              })}
            />
          </Grid>
        </Grid>
      </SectionCard>

      <SectionCard
        title={t("recruitment.vacancies.sectionDescriptions")}
        sx={{ mb: 3 }}
      >
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.vacancies.descriptionEn")}
              fullWidth
              multiline
              minRows={3}
              disabled={isSubmitting}
              error={!!errors.descriptionEn}
              helperText={errors.descriptionEn?.message}
              {...register("descriptionEn")}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("recruitment.vacancies.descriptionAr")}
              fullWidth
              multiline
              minRows={3}
              disabled={isSubmitting}
              error={!!errors.descriptionAr}
              helperText={errors.descriptionAr?.message}
              {...register("descriptionAr")}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              label={t("recruitment.vacancies.requirements")}
              fullWidth
              multiline
              minRows={3}
              disabled={isSubmitting}
              error={!!errors.requirements}
              helperText={errors.requirements?.message}
              {...register("requirements")}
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
          onClick={() => navigate("/recruitment/vacancies")}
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
  );
}
