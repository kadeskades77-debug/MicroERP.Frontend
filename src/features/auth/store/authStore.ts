import { isAxiosError } from "axios";
import { useSyncExternalStore } from "react";

import {
  translations,
  type SupportedLanguage,
} from "../../../app/i18n/translations";
import type { ApiResult } from "../../../services/api/types";
import {
  getCurrentUser,
  login as loginApi,
} from "../api/authApi";
import type {
  AuthResponse,
  CurrentUser,
  LoginRequest,
} from "../types/auth.types";
import {
  readSessionItem,
  removeSessionItem,
  writeSessionItem,
} from "../../../utils/safeStorage";

interface AuthState {
  accessToken: string | null;
  currentUser: CurrentUser | null;
  isLoading: boolean;
}

type LoginFailureReason =
  | "invalidCredentials"
  | "serverError"
  | "networkError";

const loginFailureKeys: Record<LoginFailureReason, string[]> = {
  invalidCredentials: [
    "login.invalidCredentials",
    "auth.login.invalidCredentials",
  ],
  serverError: [
    "login.serverError",
    "auth.login.serverError",
  ],
  networkError: [
    "login.networkError",
    "auth.login.networkError",
  ],
};

const loginFailureFallbacks: Record<
  SupportedLanguage,
  Record<LoginFailureReason, string>
> = {
  en: {
    invalidCredentials: "Invalid email or password.",
    serverError:
      "Unable to sign in right now. Please try again.",
    networkError:
      "Unable to connect to the server. Please try again.",
  },
  ar: {
    invalidCredentials:
      "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    serverError:
      "تعذر تسجيل الدخول حالياً. يرجى المحاولة مرة أخرى.",
    networkError:
      "تعذر الاتصال بالخادم. يرجى المحاولة مرة أخرى.",
  },
};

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

function resolveLoginMessage(
  reason: LoginFailureReason,
): string {
  const language = getLanguage();

  for (const key of loginFailureKeys[reason]) {
    const message = getTranslation(language, key);

    if (message !== undefined) {
      return message;
    }
  }

  return loginFailureFallbacks[language][reason];
}

function classifyLoginError(
  error: unknown,
): LoginFailureReason {
  if (isAxiosError(error)) {
    if (!error.response) {
      return "networkError";
    }

    const status = error.response.status;

    if (status === 400 || status === 401) {
      return "invalidCredentials";
    }

    return "serverError";
  }

  return "serverError";
}

function loginFailure(
  reason: LoginFailureReason,
): ApiResult<AuthResponse> {
  return {
    success: false,
    message: resolveLoginMessage(reason),
    data: null,
  };
}

let state: AuthState = {
  accessToken: readSessionItem("accessToken"),
  currentUser: null,
  isLoading: true,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function setState(newState: Partial<AuthState>) {
  state = {
    ...state,
    ...newState,
  };

  emit();
}

async function initializeAuth() {
  const token = readSessionItem("accessToken");

  if (!token) {
    setState({
      accessToken: null,
      currentUser: null,
      isLoading: false,
    });

    return;
  }

  try {
    const result = await getCurrentUser();

    if (!result.success || !result.data) {
      removeSessionItem("accessToken");
      removeSessionItem("user");

      setState({
        accessToken: null,
        currentUser: null,
        isLoading: false,
      });

      return;
    }

    writeSessionItem(
      "user",
      JSON.stringify(result.data),
    );

    setState({
      accessToken: token,
      currentUser: result.data,
      isLoading: false,
    });
  } catch {
    removeSessionItem("accessToken");
    removeSessionItem("user");

    setState({
      accessToken: null,
      currentUser: null,
      isLoading: false,
    });
  }
}

async function login(request: LoginRequest) {
  let loginResult: ApiResult<AuthResponse>;

  try {
    loginResult = await loginApi(request);
  } catch (error) {
    return loginFailure(classifyLoginError(error));
  }

  if (loginResult.success === false) {
    return loginFailure("invalidCredentials");
  }

  const token = loginResult.data?.token;

  if (
    typeof token !== "string" ||
    token.length === 0
  ) {
    return loginFailure("serverError");
  }

  writeSessionItem("accessToken", token);

  setState({
    accessToken: token,
    isLoading: true,
  });

  let currentUserResult: ApiResult<CurrentUser>;

  try {
    currentUserResult = await getCurrentUser();
  } catch (error) {
    removeSessionItem("accessToken");

    setState({
      accessToken: null,
      currentUser: null,
      isLoading: false,
    });

    return loginFailure(classifyLoginError(error));
  }

  if (
    !currentUserResult.success ||
    !currentUserResult.data
  ) {
    removeSessionItem("accessToken");

    setState({
      accessToken: null,
      currentUser: null,
      isLoading: false,
    });

    return loginFailure("serverError");
  }

  writeSessionItem(
    "user",
    JSON.stringify(currentUserResult.data),
  );

  setState({
    accessToken: token,
    currentUser: currentUserResult.data,
    isLoading: false,
  });

  return loginResult;
}

function logout() {
  removeSessionItem("accessToken");
  removeSessionItem("user");

  setState({
    accessToken: null,
    currentUser: null,
    isLoading: false,
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

export function useAuthStore() {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getSnapshot,
  );
}

export const authStore = {
  initializeAuth,
  login,
  logout,
};
