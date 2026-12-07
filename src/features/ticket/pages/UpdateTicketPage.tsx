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
import { useNavigate, useParams } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import {
  FormError,
  PageError,
  PageHeader,
  PageLoading,
  PageShell,
  SectionCard,
} from "../../../components";
import { useTicket } from "../hooks/useTicket";
import { useTicketCategories } from "../hooks/useTicketCategories";
import { useUpdateTicket } from "../hooks/useUpdateTicket";
import {
  updateTicketSchema,
  type UpdateTicketFormData,
} from "../schemas/updateTicketSchema";
import {
  TicketPriority,
  type UpdateTicketDto,
} from "../types/ticket.types";

export function UpdateTicketPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const ticketId = Number(id);

  const { data, isLoading, isError } = useTicket(ticketId);
  const categoriesQuery = useTicketCategories();
  const updateTicket = useUpdateTicket();
  const [serverError, setServerError] = useState("");

  const ticket = data?.data;
  const categories = categoriesQuery.data?.data ?? [];
  const schema = useMemo(() => updateTicketSchema(t), [t]);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<UpdateTicketFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: ticket?.title ?? "",
      description: ticket?.description ?? "",
      categoryId: ticket?.categoryId ?? 0,
      priority: ticket?.priority ?? TicketPriority.Medium,
      dueOn: ticket?.dueOn ? ticket.dueOn.slice(0, 10) : null,
    },
    values: ticket
      ? {
          title: ticket.title,
          description: ticket.description,
          categoryId: ticket.categoryId,
          priority: ticket.priority,
          dueOn: ticket.dueOn ? ticket.dueOn.slice(0, 10) : null,
        }
      : undefined,
  });

  const priorityValue = useWatch({ control, name: "priority" });
  const categoryIdValue = useWatch({ control, name: "categoryId" });

  const onSubmit = (data: UpdateTicketFormData) => {
    setServerError("");

    const payload: UpdateTicketDto = {};

    if (data.title !== undefined && data.title !== "") {
      payload.title = data.title;
    }
    if (data.description !== undefined && data.description !== "") {
      payload.description = data.description;
    }
    if (data.categoryId !== undefined && data.categoryId > 0) {
      payload.categoryId = data.categoryId;
    }
    if (data.priority !== undefined) {
      payload.priority = data.priority as TicketPriority;
    }
    if (data.dueOn !== undefined) {
      payload.dueOn = data.dueOn === "" ? null : data.dueOn;
    }

    if (Object.keys(payload).length === 0) {
      navigate(`/tickets/${ticketId}`);
      return;
    }

    updateTicket.mutate(
      { id: ticketId, data: payload },
      {
        onSuccess: (result) => {
          if (result.success) {
            navigate(`/tickets/${ticketId}`);
          } else {
            setServerError(result.message);
          }
        },
        onError: () => {
          setServerError(t("ticket.updateError"));
        },
      },
    );
  };

  if (isLoading) {
    return <PageLoading />;
  }

  if (isError || !ticket) {
    return <PageError message={t("ticket.loadError")} />;
  }

  return (
    <PageShell width="form">
      <PageHeader
        title={t("ticket.editTitle")}
        subtitle={t("ticket.editSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          { label: t("ticket.title"), to: "/tickets" },
          { label: ticket.ticketNumber, to: `/tickets/${ticketId}` },
          { label: t("ticket.editTitle") },
        ]}
        actions={
          <Button
            variant="outlined"
            onClick={() => navigate(`/tickets/${ticketId}`)}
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
                    setValue("priority", e.target.value as TicketPriority, {
                      shouldValidate: true,
                    })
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
            onClick={() => navigate(`/tickets/${ticketId}`)}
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
