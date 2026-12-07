import { zodResolver } from "@hookform/resolvers/zod";
import { Box, Button, CircularProgress, TextField } from "@mui/material";
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, FormError, PageHeader, PageShell, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useCreateTicketCategory } from "../hooks/useCreateTicketCategory";
import {
  createTicketCategorySchema,
  type CreateTicketCategoryFormData,
} from "../schemas/createTicketCategorySchema";

export function CreateTicketCategoryPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const [serverError, setServerError] = useState("");

  const canCreate = hasPermission(
    currentUser?.permissions,
    permissions.ticket.categoryCreate,
  );

  const createMutation = useCreateTicketCategory();
  const schema = useMemo(() => createTicketCategorySchema(t), [t]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateTicketCategoryFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  if (!canCreate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("ticket.categories.createTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            {
              label: t("ticket.categories.title"),
              to: "/tickets/categories",
            },
            { label: t("ticket.categories.createTitle") },
          ]}
        />
        <SectionCard sx={{ p: 4, textAlign: "center" }}><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  function onSubmit(data: CreateTicketCategoryFormData) {
    setServerError("");

    createMutation.mutate(
      {
        name: data.name,
        description: data.description ?? null,
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("ticket.categories.createSuccess"));
            void navigate("/tickets/categories");
          } else {
            const message =
              result.message || t("ticket.categories.createError");
            setServerError(message);
            showError(message);
          }
        },
        onError: () => {
          const message = t("ticket.categories.createError");
          setServerError(message);
          showError(message);
        },
      },
    );
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("ticket.categories.createTitle")}
        subtitle={t("ticket.categories.createSubtitle")}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          {
            label: t("ticket.categories.title"),
            to: "/tickets/categories",
          },
          { label: t("ticket.categories.createTitle") },
        ]}
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {serverError && <FormError message={serverError} />}

        <SectionCard sx={{ mb: 3 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label={t("ticket.categories.nameLabel")}
                  fullWidth
                  disabled={isSubmitting}
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  placeholder={t("ticket.categories.namePlaceholder")}
                />
              )}
            />

            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  value={field.value ?? ""}
                  label={t("ticket.categories.descriptionLabel")}
                  fullWidth
                  multiline
                  minRows={3}
                  disabled={isSubmitting}
                  error={!!errors.description}
                  helperText={errors.description?.message}
                  placeholder={t(
                    "ticket.categories.descriptionPlaceholder",
                  )}
                />
              )}
            />
          </Box>
        </SectionCard>

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => void navigate("/tickets/categories")}
            disabled={isSubmitting}
            sx={{ color: "text.secondary" }}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isSubmitting || createMutation.isPending}
            startIcon={
              isSubmitting || createMutation.isPending ? (
                <CircularProgress size={16} color="inherit" />
              ) : undefined
            }
          >
            {t("common.save")}
          </Button>
        </Box>
      </form>
    </PageShell>
  );
}
