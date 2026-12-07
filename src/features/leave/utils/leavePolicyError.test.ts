import {
  AxiosError,
  AxiosHeaders,
  type InternalAxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { describe, expect, it } from "vitest";

import { getLeavePolicyErrorMessage } from "./leavePolicyError";

const t = (key: string): string => key;

const FALLBACK_KEY = "leavePolicy.errorServer";

const EN = {
  forbidden: "You do not have permission to perform this action.",
  network: "Cannot reach the server. Check your connection and try again.",
  server: "Something went wrong on the server. Please try again later.",
  unauthorized: "Your session has expired. Please sign in again.",
};

function makeConfig(): InternalAxiosRequestConfig {
  return { headers: new AxiosHeaders() };
}

function axiosError(status: number, data?: unknown): AxiosError {
  const config = makeConfig();
  const response: AxiosResponse = {
    data,
    status,
    statusText: "",
    headers: {},
    config,
  };

  return new AxiosError(
    "Request failed with status code",
    AxiosError.ERR_BAD_REQUEST,
    config,
    undefined,
    response,
  );
}

function networkError(): AxiosError {
  return new AxiosError(
    "Network Error",
    AxiosError.ERR_NETWORK,
    makeConfig(),
  );
}

describe("getLeavePolicyErrorMessage — LP-specific handling", () => {
  it("returns errorUnexpected for null and undefined", () => {
    expect(getLeavePolicyErrorMessage(null, FALLBACK_KEY, t)).toBe(
      "leavePolicy.errorUnexpected",
    );
    expect(getLeavePolicyErrorMessage(undefined, FALLBACK_KEY, t)).toBe(
      "leavePolicy.errorUnexpected",
    );
  });

  it("maps a known duplicate-policy payload to its business key", () => {
    const error = axiosError(400, {
      message: "A leave policy for this leave type already exists.",
    });

    expect(getLeavePolicyErrorMessage(error, FALLBACK_KEY, t)).toBe(
      "leavePolicy.errorDuplicate",
    );
  });

  it("maps other known business payloads to their keys", () => {
    expect(
      getLeavePolicyErrorMessage(
        axiosError(400, { message: "Leave type is required." }),
        FALLBACK_KEY,
        t,
      ),
    ).toBe("leavePolicy.leaveTypeRequired");
    expect(
      getLeavePolicyErrorMessage(
        axiosError(422, {
          message:
            "Max negative days must be greater than zero when negative balance is allowed.",
        }),
        FALLBACK_KEY,
        t,
      ),
    ).toBe("leavePolicy.maxNegativeDaysRequired");
  });

  it("returns an unknown single-line payload as-is", () => {
    expect(
      getLeavePolicyErrorMessage(
        axiosError(400, { message: "Some issue" }),
        FALLBACK_KEY,
        t,
      ),
    ).toBe("Some issue");
  });

  it("formats a multiline payload with the check-fields prefix", () => {
    expect(
      getLeavePolicyErrorMessage(
        axiosError(400, { message: "First problem\nSecond problem" }),
        FALLBACK_KEY,
        t,
      ),
    ).toBe("leavePolicy.errorCheckFields First problem • Second problem");
  });

  it("delegates non-4xx-401-403 handling to the shared apiError messages", () => {
    expect(
      getLeavePolicyErrorMessage(networkError(), FALLBACK_KEY, t),
    ).toBe(EN.network);
    expect(
      getLeavePolicyErrorMessage(
        axiosError(401, { message: "secret payload" }),
        FALLBACK_KEY,
        t,
      ),
    ).toBe(EN.unauthorized);
    expect(
      getLeavePolicyErrorMessage(
        axiosError(403, { message: "secret payload" }),
        FALLBACK_KEY,
        t,
      ),
    ).toBe(EN.forbidden);
    expect(
      getLeavePolicyErrorMessage(
        axiosError(500, { message: "boom payload" }),
        FALLBACK_KEY,
        t,
      ),
    ).toBe(EN.server);
  });

  it("suppresses business payloads on 403", () => {
    const error = axiosError(403, {
      message: "A leave policy for this leave type already exists.",
    });

    expect(getLeavePolicyErrorMessage(error, FALLBACK_KEY, t)).toBe(EN.forbidden);
  });

  it("delegates the fallback key to the shared helper", () => {
    expect(
      getLeavePolicyErrorMessage(axiosError(404, {}), FALLBACK_KEY, t),
    ).toBe(FALLBACK_KEY);
    expect(
      getLeavePolicyErrorMessage(new Error("plain"), FALLBACK_KEY, t),
    ).toBe(FALLBACK_KEY);
  });

  it("returns AR shared messages when appLanguage is ar", () => {
    localStorage.setItem("appLanguage", "ar");

    expect(
      getLeavePolicyErrorMessage(networkError(), FALLBACK_KEY, t),
    ).toBe("تعذر الوصول إلى الخادم. تحقق من اتصالك بالإنترنت وحاول مرة أخرى.");
    expect(
      getLeavePolicyErrorMessage(
        axiosError(401, { message: "x" }),
        FALLBACK_KEY,
        t,
      ),
    ).toBe("انتهت صلاحية جلستك. يرجى تسجيل الدخول مرة أخرى.");
  });
});
