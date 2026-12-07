import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Box, Button, CircularProgress, Grid, TextField, Typography } from "@mui/material";
import { useMemo } from "react";
import { useForm } from "react-hook-form";

import { useTranslation } from "../../../app/i18n";
import { SectionCard } from "../../../components";
import { focusFirstFormError } from "../../recruitment/utils/form";
import {
  createTrackRequestSchema,
  type TrackRequestFormValues,
} from "../schemas/publicTrackSchema";

interface TrackRequestFormProps {
  pending: boolean;
  error: string | null;
  onSubmit: (values: {
    applicationReference: string;
    email: string;
  }) => void | Promise<void>;
}

/**
 * Step 1 — request form.
 *
 * Sends the application reference and email to the public tracking
 * challenge endpoint. The backend always answers with the same generic
 * confirmation, so this form never claims the application exists.
 */
export function TrackRequestForm({
  pending,
  error,
  onSubmit,
}: TrackRequestFormProps) {
  const { t } = useTranslation();

  const schema = useMemo(
    () => createTrackRequestSchema(t),
    [t],
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TrackRequestFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      reference: "",
      email: "",
    },
  });

  const disabled = pending;

  function handleValidSubmit(values: TrackRequestFormValues) {
    void onSubmit({
      applicationReference: values.reference.trim(),
      email: values.email.trim(),
    });
  }

  return (
    <SectionCard title={t("publicCareers.track.request.sectionTitle")}>
      <Box
        component="form"
        onSubmit={handleSubmit(handleValidSubmit, focusFirstFormError)}
        noValidate
      >
        {error && (
          <Alert severity="error" role="alert" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Typography
          variant="body2"
          sx={{ color: "text.secondary", mb: 3 }}
        >
          {t("publicCareers.track.request.description")}
        </Typography>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("publicCareers.track.request.reference")}
              fullWidth
              required
              disabled={disabled}
              autoComplete="off"
              error={!!errors.reference}
              helperText={
                errors.reference?.message ??
                t("publicCareers.track.request.referenceHint")
              }
              {...register("reference")}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label={t("publicCareers.track.request.email")}
              type="email"
              fullWidth
              required
              disabled={disabled}
              autoComplete="email"
              error={!!errors.email}
              helperText={
                errors.email?.message ??
                t("publicCareers.track.request.emailHint")
              }
              {...register("email")}
            />
          </Grid>
        </Grid>

        <Box
          sx={{
            mt: 3,
            display: "flex",
            justifyContent: "flex-end",
            gap: 1.5,
            flexWrap: "wrap",
          }}
        >
          <Button
            type="submit"
            variant="contained"
            disabled={disabled}
            sx={{ minWidth: 160 }}
          >
            {pending ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              t("publicCareers.track.request.submit")
            )}
          </Button>
        </Box>
      </Box>
    </SectionCard>
  );
}
