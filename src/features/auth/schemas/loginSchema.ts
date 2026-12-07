import { z } from "zod";

import {
  translations,
  type SupportedLanguage,
} from "../../../app/i18n/translations";

type LoginValidationKey =
  | "login.usernameRequired"
  | "login.passwordRequired";

function getLanguage(): SupportedLanguage {
  let stored: string | null = null;

  try {
    stored = localStorage.getItem("appLanguage");
  } catch {
    /* storage unavailable: fall back to default */
  }

  return stored === "ar" || stored === "en"
    ? stored
    : "en";
}

function getTranslation(
  language: SupportedLanguage,
  key: string,
): string | undefined {
  const bundle = translations[language] as Record<
    string,
    unknown
  >;

  let current: unknown = bundle;

  for (const segment of key.split(".")) {
    if (
      typeof current !== "object" ||
      current === null
    ) {
      return undefined;
    }

    current = (current as Record<string, unknown>)[
      segment
    ];
  }

  return typeof current === "string"
    ? current
    : undefined;
}

function resolveMessage(key: LoginValidationKey): string {
  return (
    getTranslation(getLanguage(), key) ??
    getTranslation("en", key) ??
    key
  );
}

export const loginSchema = z.object({
  userName: z
    .string()
    .min(1, { error: () => resolveMessage("login.usernameRequired") }),

  password: z
    .string()
    .min(1, { error: () => resolveMessage("login.passwordRequired") }),
});

export type LoginFormData = z.infer<typeof loginSchema>;
