import { zodResolver } from "@hookform/resolvers/zod";
import {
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
import { FormError, PageHeader, PageShell, SectionCard } from "../../../components";
import { useCreateTicket } from "../hooks/useCreateTicket";
import { useTicketCategories } from "../hooks/useTicketCategories";
import {
  createTicketSchema,
  type CreateTicketFormData,
} from "../schemas/createTicketSchema";
import { TicketPriority, type CreateTicketDto } from "../types/ticket.types";

export function CreateTicketPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const createTicket = useCreateTicket();
  const categoriesQuery = useTicketCategories();
  const [serverError, setServerError] = useState("");

  const categories = categoriesQuery.data?.data ?? [];
  const schema = useMemo(() => createTicketSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateTicketFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      categoryId: 0,
      priority: TicketPriority.Medium,
      dueOn: null,
    },
  });

  const priorityValue = useWatch({ control, name: "priority" });
  const categoryIdValue = useWatch({ control, name: "categoryId" });

  const onSubmit = (data: CreateTicketFormData) => {
    setServerError("");

    // D-11: ordinary ticket creation never carries routing values.
    // Responsible department and assignee are chosen later through
    // the authorized triage/routing workflow.
    const payload: CreateTicketDto = {
      title: data.title,
      description: data.description,
      categoryId: data.categoryId,
      priority: data.priority as TicketPriority,
      dueOn: data.dueOn === "" ? null : (data.dueOn ?? null),
    };

    createTicket.mutate(payload, {
      onSuccess: (result) => {
        if (result.success) {
          navigate("/tickets");
        } else {
          setServerError(result.message);
        }
      },
      onError: () => {
        setServerError(t("ticket.createError"));
      },
    });
  };

  return (
    <PageShell width="form">
      <PageHeader
        title={t("ticket.createTitle")}
        subtitle={t("ticket.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("ticket.title"), to: "/tickets" },
          { label: t("ticket.createTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate("/tickets")}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
        }
      />

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <FormError message={serverError} />}

        <SectionCard
          title={t("ticket.ticketInformation")}
          sx={{ mb: 3 }}
        >
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("ticket.title_label")}
                fullWidth
                disabled={isSubmitting}
                error={!!errors.title}
                helperText={errors.title?.message}
                placeholder={t("ticket.titlePlaceholder")}
                {...register("title")}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label={t("ticket.description")}
                fullWidth
                multiline
                rows={4}
                disabled={isSubmitting}
                error={!!errors.description}
                helperText={errors.description?.message}
                placeholder={t("ticket.descriptionPlaceholder")}
                {...register("description")}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl
                fullWidth
                error={!!errors.categoryId}
                disabled={isSubmitting}
              >
                <InputLabel>{t("ticket.category")}</InputLabel>
                <Select
                  value={Number.isFinite(categoryIdValue) ? categoryIdValue : 0}
                  label={t("ticket.category")}
                  onChange={(e) =>
                    setValue("categoryId", Number(e.target.value), {
                      shouldValidate: true,
                    })
                  }
                >
                  <MenuItem value={0} disabled>
                    {t("ticket.selectCategory")}
                  </MenuItem>
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
                {errors.categoryId && (
                  <FormHelperText>
                    {errors.categoryId.message}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl
                fullWidth
                error={!!errors.priority}
                disabled={isSubmitting}
              >
                <InputLabel>{t("ticket.priority")}</InputLabel>
                <Select
                  value={priorityValue}
                  label={t("ticket.priority")}
                  onChange={(e) =>
                    setValue(
                      "priority",
                      e.target.value as TicketPriority,
                      {
                        shouldValidate: true,
                      },
                    )
                  }
                >
                  <MenuItem value={TicketPriority.Low}>
                    {t("ticket.priorityLow")}
                  </MenuItem>
                  <MenuItem value={TicketPriority.Medium}>
                    {t("ticket.priorityMedium")}
                  </MenuItem>
                  <MenuItem value={TicketPriority.High}>
                    {t("ticket.priorityHigh")}
                  </MenuItem>
                  <MenuItem value={TicketPriority.Critical}>
                    {t("ticket.priorityCritical")}
                  </MenuItem>
                </Select>
                {errors.priority && (
                  <FormHelperText>
                    {errors.priority.message}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label={t("ticket.dueDate")}
                type="date"
                fullWidth
                disabled={isSubmitting}
                error={!!errors.dueOn}
                helperText={errors.dueOn?.message}
                slotProps={{
                  inputLabel: { shrink: true },
                }}
                {...register("dueOn")}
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
            onClick={() => navigate("/tickets")}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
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
    </PageShell>
  );
}
