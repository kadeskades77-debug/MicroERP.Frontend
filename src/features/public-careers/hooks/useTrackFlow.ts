import { useCallback, useEffect, useRef, useState } from "react";

import { useTranslation } from "../../../app/i18n";
import { getApiErrorMessage } from "../../../services/api/apiError";
import {
  requestPublicTrackingChallenge,
  verifyPublicTrackingChallenge,
} from "../api/publicJobPortalApi";
import type {
  PublicApplicationStatusDto,
  TrackStep,
} from "../types/track.types";

/**
 * Server resend cooldown from `PublicApplicationTrackingService.ResendCooldown`.
 * The client mirrors this only to guide the resend control; the server
 * remains authoritative and silently ignores requests inside the window.
 */
const RESEND_COOLDOWN_MS = 60_000;

const RESEND_TICK_MS = 1_000;

export interface TrackRequestInput {
  applicationReference: string;
  email: string;
}

/**
 * Real public application-tracking flow.
 *
 * Sequence: request challenge → verify code → safe status snapshot.
 * The challenge request always receives the same generic backend response
 * whether or not the application exists; only a successful verification
 * returns application data.
 */
export function useTrackFlow() {
  const { t } = useTranslation();
  const [step, setStep] = useState<TrackStep>("request");
  const [requestPending, setRequestPending] = useState(false);
  const [verifyPending, setVerifyPending] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [resendError, setResendError] = useState<string | null>(null);
  const [result, setResult] =
    useState<PublicApplicationStatusDto | null>(null);
  const [resendCooldownEndsAt, setResendCooldownEndsAt] =
    useState<number | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [identity, setIdentity] =
    useState<TrackRequestInput | null>(null);

  const disposedRef = useRef(false);

  useEffect(() => {
    disposedRef.current = false;
    return () => {
      disposedRef.current = true;
    };
  }, []);

  useEffect(() => {
    if (resendCooldownEndsAt === null) return undefined;

    const id = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);

      if (resendCooldownEndsAt <= current) {
        setResendCooldownEndsAt(null);
      }
    }, RESEND_TICK_MS);

    return () => {
      window.clearInterval(id);
    };
  }, [resendCooldownEndsAt]);

  const resendCooldownRemainingMs =
    resendCooldownEndsAt === null
      ? 0
      : Math.max(0, resendCooldownEndsAt - nowMs);

  const clearVerifyState = useCallback(() => {
    setVerifyPending(false);
    setVerifyError(null);
  }, []);

  const startCooldown = useCallback(() => {
    const endsAt = Date.now() + RESEND_COOLDOWN_MS;
    setNowMs(Date.now());
    setResendCooldownEndsAt(endsAt);
  }, []);

  const sendChallengeRequest = useCallback(
    async (input: TrackRequestInput): Promise<boolean> => {
      try {
        const response =
          await requestPublicTrackingChallenge(input);

        if (!response.success) {
          if (!disposedRef.current) {
            setRequestError(
              response.message ||
                t("publicCareers.track.request.genericError"),
            );
          }
          return false;
        }

        if (!disposedRef.current) {
          setIdentity(input);
          setRequestError(null);
          setResendError(null);
          clearVerifyState();
          startCooldown();
          setStep("verify");
        }

        return true;
      } catch (error) {
        if (!disposedRef.current) {
          setRequestError(
            getApiErrorMessage(
              error,
              t("publicCareers.track.request.genericError"),
            ),
          );
        }
        return false;
      }
    },
    [clearVerifyState, startCooldown, t],
  );

  const submitRequest = useCallback(
    async (input: TrackRequestInput) => {
      if (requestPending || verifyPending) return;

      setRequestPending(true);
      setRequestError(null);
      setResendError(null);

      try {
        await sendChallengeRequest(input);
      } finally {
        if (!disposedRef.current) {
          setRequestPending(false);
        }
      }
    },
    [requestPending, sendChallengeRequest, verifyPending],
  );

  const submitVerify = useCallback(
    async (code: string) => {
      if (requestPending || verifyPending) return;

      if (!identity) return;

      setVerifyPending(true);
      setVerifyError(null);

      try {
        const response = await verifyPublicTrackingChallenge({
          applicationReference: identity.applicationReference,
          email: identity.email,
          code,
        });

        if (disposedRef.current) return;

        if (
          !response.success ||
          response.data === null
        ) {
          setVerifyError(
            response.message ||
              t("publicCareers.track.verify.genericFailure"),
          );
          return;
        }

        setResult(response.data);
        setStep("result");
      } catch (error) {
        if (disposedRef.current) return;

        setVerifyError(
          getApiErrorMessage(
            error,
            t("publicCareers.track.verify.genericFailure"),
          ),
        );
      } finally {
        if (!disposedRef.current) {
          setVerifyPending(false);
        }
      }
    },
    [identity, requestPending, t, verifyPending],
  );

  const resendChallenge = useCallback(async () => {
    if (requestPending || verifyPending) return;

    if (!identity) return;

    if (resendCooldownRemainingMs > 0) return;

    setRequestPending(true);
    setResendError(null);

    try {
      const response =
        await requestPublicTrackingChallenge(identity);

      if (disposedRef.current) return;

      if (!response.success) {
        setResendError(
          response.message ||
            t("publicCareers.track.request.genericError"),
        );
        return;
      }

      setResendError(null);
      setVerifyError(null);
      startCooldown();
    } catch (error) {
      if (disposedRef.current) return;

      setResendError(
        getApiErrorMessage(
          error,
          t("publicCareers.track.request.genericError"),
        ),
      );
    } finally {
      if (!disposedRef.current) {
        setRequestPending(false);
      }
    }
  }, [
    identity,
    requestPending,
    resendCooldownRemainingMs,
    startCooldown,
    t,
    verifyPending,
  ]);

  const backToRequest = useCallback(() => {
    setRequestPending(false);
    clearVerifyState();
    setRequestError(null);
    setResendError(null);
    setResult(null);
    setResendCooldownEndsAt(null);
    setIdentity(null);
    setStep("request");
  }, [clearVerifyState]);

  const restart = backToRequest;

  return {
    step,
    requestPending,
    verifyPending,
    requestError,
    verifyError,
    resendError,
    result,
    resendCooldownRemainingMs,
    canResend:
      identity !== null &&
      resendCooldownRemainingMs <= 0 &&
      !requestPending &&
      !verifyPending,
    submitRequest,
    submitVerify,
    resendChallenge,
    backToRequest,
    restart,
  };
}
