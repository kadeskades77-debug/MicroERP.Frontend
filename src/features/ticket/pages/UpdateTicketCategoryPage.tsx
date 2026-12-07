import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  TextField,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";

import { hasPermission, permissions } from "../../../app/authorization";
import { useTranslation } from "../../../app/i18n";
import { useSnackbar } from "../../../app/providers/SnackbarContext";
import { AccessDenied, FormError, PageError, PageHeader, PageLoading, PageShell, SectionCard } from "../../../components";
import { useAuthStore } from "../../auth/store/authStore";
import { useTicketCategory } from "../hooks/useTicketCategory";
import { useUpdateTicketCategory } from "../hooks/useUpdateTicketCategory";
import {
  updateTicketCategorySchema,
  type UpdateTicketCategoryFormData,
} from "../schemas/updateTicketCategorySchema";

export function UpdateTicketCategoryPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { showError, showSuccess } = useSnackbar();
  const { currentUser } = useAuthStore();
  const [serverError, setServerError] = useState("");

  const categoryId = Number(id);

  const { data, isLoading, isError, error } =
    useTicketCategory(categoryId);
  const updateMutation = useUpdateTicketCategory();

  const canUpdate = hasPermission(
    currentUser?.permissions,
    permissions.ticket.categoryUpdate,
  );

  const category = data?.data;

  const schema = useMemo(() => updateTicketCategorySchema(t), [t]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UpdateTicketCategoryFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (category) {
      reset({
        name: category.name,
        description: category.description ?? "",
        isActive: category.isActive,
      });
    }
  }, [category, reset]);

  if (!canUpdate) {
    return (
      <PageShell width="narrow">
        <PageHeader
          title={t("ticket.categories.editTitle")}
          breadcrumbs={[
            { label: t("common.home"), to: "/dashboard" },
            {
              label: t("ticket.categories.title"),
              to: "/tickets/categories",
            },
            { label: t("ticket.categories.editTitle") },
          ]}
        />
        <SectionCard sx={{ p: 4, textAlign: "center" }}><AccessDenied /></SectionCard>
      </PageShell>
    );
  }

  if (isLoading) return <PageLoading />;
  if (isError || !category) {
    return (
      <PageError
        message={error?.message ?? t("ticket.categories.loadError")}
      />
    );
  }

  function onSubmit(data: UpdateTicketCategoryFormData) {
    setServerError("");

    updateMutation.mutate(
      {
        id: categoryId,
        dto: {
          name: data.name,
          description: data.description ?? null,
          isActive: data.isActive,
        },
      },
      {
        onSuccess: (result) => {
          if (result.success) {
            showSuccess(t("ticket.categories.updateSuccess"));
            void navigate("/tickets/categories");
          } else {
            const message =
              result.message || t("ticket.categories.updateError");
            setServerError(message);
            showError(message);
          }
        },
        onError: () => {
          const message = t("ticket.categories.updateError");
          setServerError(message);
          showError(message);
        },
      },
    );
  }

  return (
    <PageShell width="narrow">
      <PageHeader
        title={t("ticket.categories.editTitle")}
        subtitle={category.name}
        breadcrumbs={[
          { label: t("common.home"), to: "/dashboard" },
          {
            label: t("ticket.categories.title"),
            to: "/tickets/categories",
          },
          { label: `#${category.id}` },
          { label: t("ticket.categories.editTitle") },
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

            <Controller
              name="isActive"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value}
                      disabled={isSubmitting}
                      onChange={(e) => field.onChange(e.target.checked)}
                    />
                  }
                  label={t("ticket.categories.activeLabel")}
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
            disabled={isSubmitting || updateMutation.isPending}
            startIcon={
              isSubmitting || updateMutation.isPending ? (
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
