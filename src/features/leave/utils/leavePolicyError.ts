import { isAxiosError } from "axios";

import {
  canSurfacePayloadMessage,
  getApiErrorMessage,
} from "../../../services/api/apiError";

type Translate = (key: string) => string;

const BUSINESS_ERROR_KEYS: Record<string, string> = {
  "A leave policy for this leave type already exists.":
    "leavePolicy.errorDuplicate",
  "Leave type is required.": "leavePolicy.leaveTypeRequired",
  "Max negative days must be greater than zero when negative balance is allowed.":
    "leavePolicy.maxNegativeDaysRequired",
};

function extractPayloadMessage(error: unknown): string | undefined {
  if (!isAxiosError(error)) return undefined;

  const data = error.response?.data;
  if (!data || typeof data !== "object") return undefined;

  const message = (data as { message?: unknown }).message;
  return typeof message === "string" && message.trim() ? message : undefined;
}

function formatMultilineMessage(message: string, t: Translate): string {
  const lines = message
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length <= 1) return message;

  return `${t("leavePolicy.errorCheckFields")} ${lines.join(" • ")}`;
}

export function getLeavePolicyErrorMessage(
  error: unknown,
  fallbackKey: string,
  t: Translate,
): string {
  if (error == null) {
    return t("leavePolicy.errorUnexpected");
  }

  if (
    isAxiosError(error) &&
    error.response &&
    canSurfacePayloadMessage(error.response.status)
  ) {
    const message = extractPayloadMessage(error);

    if (message) {
      const businessKey =
        BUSINESS_ERROR_KEYS[message.trim()];

      if (businessKey) {
        return t(businessKey);
      }

      return formatMultilineMessage(message, t);
    }
  }

  return getApiErrorMessage(error, t(fallbackKey));
}
