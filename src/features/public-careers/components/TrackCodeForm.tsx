import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
} from "@mui/material";
import { useMemo } from "react";
import { useForm } from "react-hook-form";

import { useTranslation } from "../../../app/i18n";
import { FormError, SectionCard } from "../../../components";
import { focusFirstFormError } from "../../recruitment/utils/form";
import {
  createTrackCodeSchema,
  type TrackCodeFormValues,
} from "../schemas/publicTrackSchema";

interface TrackCodeFormProps {
  pending: boolean;
  error: string | null;
  resendError: string | null;
  canResend: boolean;
  resendCooldownSeconds: number;
  onSubmit: (code: string) => void | Promise<void>;
  onResend: () => void | Promise<void>;
  onBack: () => void;
  onRestart: () => void;
}

/**
 * Step 2 — verification-code form.
 *
 * Submits the six-digit code to the public tracking verify endpoint.
 * All verification failures surface one generic backend message; the form
 * does not distinguish expiry, attempt limits, or unknown applications.
 */
export function TrackCodeForm({
  pending,
  error,
  resendError,
  canResend,
  resendCooldownSeconds,
  onSubmit,
  onResend,
  onBack,
  onRestart,
}: TrackCodeFormProps) {
  const { t } = useTranslation();

  const schema = useMemo(() => createTrackCodeSchema(t), [t]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TrackCodeFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: "",
    },
  });

  const disabled = pending;
  const resendDisabled = pending || !canResend;

  function handleValidSubmit(values: TrackCodeFormValues) {
    void onSubmit(values.code.trim());
  }

  const resendHint =
    resendCooldownSeconds > 0
      ? t("publicCareers.track.verify.resendCooldownHint", {
          seconds: String(resendCooldownSeconds),
        })
      : t("publicCareers.track.verify.resendReadyHint");

  return (
    <SectionCard title={t("publicCareers.track.verify.sectionTitle")}>
      <Box
        component="form"
        onSubmit={handleSubmit(handleValidSubmit, focusFirstFormError)}
        noValidate
      >
        <Typography variant="body2" sx={{ color: "text.secondary", mb: 3 }}>
          {t("publicCareers.track.verify.description")}
        </Typography>

        {error && <FormError message={error} />}

        {resendError && (
          <FormError message={resendError} />
        )}

        <TextField
          label={t("publicCareers.track.verify.code")}
          fullWidth
          required
          disabled={disabled}
          error={!!errors.code}
          helperText={
            errors.code?.message ?? t("publicCareers.track.verify.codeHint")
          }
          slotProps={{
            htmlInput: {
              maxLength: 6,
              autoComplete: "one-time-code",
              inputMode: "numeric",
              pattern: "[0-9]*",
              autoCapitalize: "off",
              autoCorrect: "off",
              spellCheck: false,
            },
          }}
          {...register("code")}
        />

        <Box
          sx={{
            mt: 3,
            display: "flex",
            gap: 1.5,
            flexWrap: "wrap",
            alignItems: "center",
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
              t("publicCareers.track.verify.submit")
            )}
          </Button>

          <Button
            variant="outlined"
            disabled={pending}
            onClick={onBack}
            sx={{ color: "text.secondary" }}
          >
            {t("common.back")}
          </Button>

          <Button
            variant="outlined"
            disabled={resendDisabled}
            onClick={() => {
              void onResend();
            }}
            sx={{ color: "text.secondary" }}
          >
            {t("publicCareers.track.verify.resend")}
          </Button>

          <Typography
            variant="caption"
            sx={{ color: "text.secondary", flexGrow: 1, minWidth: 0 }}
            role="status"
            aria-live="polite"
          >
            {resendHint}
          </Typography>
        </Box>

        <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-start" }}>
          <Button
            variant="text"
            disabled={pending}
            onClick={onRestart}
            sx={{ color: "text.secondary" }}
          >
            {t("publicCareers.track.verify.startOver")}
          </Button>
        </Box>
      </Box>
    </SectionCard>
  );
}
