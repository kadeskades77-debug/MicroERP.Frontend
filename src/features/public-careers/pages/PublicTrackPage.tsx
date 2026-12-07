import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import { Link as RouterLink } from "react-router-dom";

import { useTranslation } from "../../../app/i18n";
import { PageHeader, PageShell } from "../../../components";
import { TrackCodeForm } from "../components/TrackCodeForm";
import { TrackRequestForm } from "../components/TrackRequestForm";
import { TrackResultView } from "../components/TrackResultView";
import { useTrackFlow } from "../hooks/useTrackFlow";

const STEP_ORDER = ["request", "verify", "result"] as const;

function stepIndexOf(step: ReturnType<typeof useTrackFlow>["step"]) {
  return STEP_ORDER.indexOf(step);
}

/**
 * Public application tracking page (`/careers/track`).
 *
 * Single route with three internal steps: Request → Verify → Result.
 * Wired to the public backend tracking endpoints. A successful challenge
 * request always receives the same generic confirmation; application data
 * is shown only after a successful verification.
 */
export function PublicTrackPage() {
  const { t } = useTranslation();
  const flow = useTrackFlow();

  const stepLabels = [
    t("publicCareers.track.steps.request"),
    t("publicCareers.track.steps.verify"),
    t("publicCareers.track.steps.result"),
  ];

  const activeStepIndex = stepIndexOf(flow.step);

  return (
    <PageShell width="detail" padding="page">
      <PageHeader
        title={t("publicCareers.track.title")}
        subtitle={t("publicCareers.track.subtitle")}
        breadcrumbs={[
          { label: t("publicCareers.list.title"), to: "/careers" },
          { label: t("publicCareers.track.title") },
        ]}
      />

      <Box sx={{ mb: 4 }}>
        <Stepper activeStep={activeStepIndex} alternativeLabel>
          {stepLabels.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Box>

      <Box
        role="status"
        aria-live="polite"
        sx={{
          position: "absolute",
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: "hidden",
          clip: "rect(0, 0, 0, 0)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        {stepLabels[activeStepIndex]}
      </Box>

      {flow.step === "request" && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TrackRequestForm
            pending={flow.requestPending}
            error={flow.requestError}
            onSubmit={flow.submitRequest}
          />
          <Box sx={{ display: "flex", justifyContent: "flex-start" }}>
            <Button
              component={RouterLink}
              to="/careers"
              variant="outlined"
              sx={{ color: "text.secondary" }}
            >
              {t("publicCareers.detail.backToList")}
            </Button>
          </Box>
        </Box>
      )}

      {flow.step === "verify" && (
        <TrackCodeForm
          pending={flow.requestPending || flow.verifyPending}
          error={flow.verifyError}
          resendError={flow.resendError}
          canResend={flow.canResend}
          resendCooldownSeconds={Math.ceil(
            flow.resendCooldownRemainingMs / 1000,
          )}
          onSubmit={flow.submitVerify}
          onResend={flow.resendChallenge}
          onBack={flow.backToRequest}
          onRestart={flow.restart}
        />
      )}

      {flow.step === "result" && flow.result && (
        <TrackResultView
          result={flow.result}
          onStartOver={flow.restart}
        />
      )}
    </PageShell>
  );
}
