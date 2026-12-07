import {
  AxiosError,
  AxiosHeaders,
  type InternalAxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { describe, expect, it } from "vitest";

import {
  canSurfacePayloadMessage,
  getApiErrorMessage,
  getApiErrorMessageAsync,
  getQueryErrorMessage,
} from "./apiError";

const FALLBACK = "Fallback message";

const EN = {
  forbidden: "You do not have permission to perform this action.",
  network: "Cannot reach the server. Check your connection and try again.",
  server: "Something went wrong on the server. Please try again later.",
  unauthorized: "Your session has expired. Please sign in again.",
};

const AR = {
  forbidden: "ليس لديك صلاحية لتنفيذ هذا الإجراء.",
  network: "تعذر الوصول إلى الخادم. تحقق من اتصالك بالإنترنت وحاول مرة أخرى.",
  server: "حدث خطأ في الخادم. يرجى المحاولة مرة أخرى لاحقاً.",
  unauthorized: "انتهت صلاحية جلستك. يرجى تسجيل الدخول مرة أخرى.",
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

describe("getApiErrorMessage — status-aware shared handling", () => {
  it("returns the EN network message when there is no response", () => {
    expect(getApiErrorMessage(networkError(), FALLBACK)).toBe(EN.network);
  });

  it("returns the EN unauthorized message for 401 and suppresses the payload", () => {
    const error = axiosError(401, { message: "secret payload" });

    expect(getApiErrorMessage(error, FALLBACK)).toBe(EN.unauthorized);
  });

  it("returns the EN forbidden message for 403 and suppresses the payload", () => {
    const error = axiosError(403, { message: "secret payload" });

    expect(getApiErrorMessage(error, FALLBACK)).toBe(EN.forbidden);
  });

  it("returns the EN server message for 5xx and suppresses the payload", () => {
    expect(getApiErrorMessage(axiosError(500, { message: "boom" }), FALLBACK)).toBe(
      EN.server,
    );
    expect(
      getApiErrorMessage(axiosError(503, { message: "boom" }), FALLBACK),
    ).toBe(EN.server);
  });

  it("returns AR messages when appLanguage is ar", () => {
    localStorage.setItem("appLanguage", "ar");

    expect(getApiErrorMessage(networkError(), FALLBACK)).toBe(AR.network);
    expect(getApiErrorMessage(axiosError(401, { message: "x" }), FALLBACK)).toBe(
      AR.unauthorized,
    );
    expect(getApiErrorMessage(axiosError(403, { message: "x" }), FALLBACK)).toBe(
      AR.forbidden,
    );
    expect(getApiErrorMessage(axiosError(500, { message: "x" }), FALLBACK)).toBe(
      AR.server,
    );
  });

  it("surfaces the payload message for ordinary 4xx responses", () => {
    const error = axiosError(400, { message: "Validation failed" });

    expect(getApiErrorMessage(error, FALLBACK)).toBe("Validation failed");
  });

  it("uses the payload detail when message is absent", () => {
    const error = axiosError(422, { detail: "Unprocessable content" });

    expect(getApiErrorMessage(error, FALLBACK)).toBe("Unprocessable content");
  });

  it("falls back for 4xx responses without a usable payload", () => {
    expect(getApiErrorMessage(axiosError(404, {}), FALLBACK)).toBe(FALLBACK);
    expect(getApiErrorMessage(axiosError(404, "not json"), FALLBACK)).toBe(
      FALLBACK,
    );
  });

  it("returns the fallback for non-axios errors", () => {
    expect(getApiErrorMessage(new Error("plain"), FALLBACK)).toBe(FALLBACK);
    expect(getApiErrorMessage(null, FALLBACK)).toBe(FALLBACK);
    expect(getApiErrorMessage(undefined, FALLBACK)).toBe(FALLBACK);
  });
});

describe("getApiErrorMessageAsync — status-aware shared handling", () => {
  it("returns the network message when there is no response", async () => {
    await expect(getApiErrorMessageAsync(networkError(), FALLBACK)).resolves.toBe(
      EN.network,
    );
  });

  it("returns status messages and suppresses payloads", async () => {
    await expect(
      getApiErrorMessageAsync(axiosError(401, { message: "secret" }), FALLBACK),
    ).resolves.toBe(EN.unauthorized);
    await expect(
      getApiErrorMessageAsync(axiosError(403, { message: "secret" }), FALLBACK),
    ).resolves.toBe(EN.forbidden);
    await expect(
      getApiErrorMessageAsync(axiosError(500, { message: "boom" }), FALLBACK),
    ).resolves.toBe(EN.server);
  });

  it("still surfaces payload messages for ordinary 4xx", async () => {
    await expect(
      getApiErrorMessageAsync(
        axiosError(400, { message: "Validation failed" }),
        FALLBACK,
      ),
    ).resolves.toBe("Validation failed");
  });
});

describe("getQueryErrorMessage — status-aware shared handling", () => {
  it("returns the network message when there is no response", () => {
    expect(getQueryErrorMessage(networkError(), FALLBACK)).toBe(EN.network);
  });

  it("returns status messages for 401/403/5xx", () => {
    expect(getQueryErrorMessage(axiosError(401, { message: "x" }), FALLBACK)).toBe(
      EN.unauthorized,
    );
    expect(getQueryErrorMessage(axiosError(403, { message: "x" }), FALLBACK)).toBe(
      EN.forbidden,
    );
    expect(getQueryErrorMessage(axiosError(500, { message: "x" }), FALLBACK)).toBe(
      EN.server,
    );
  });

  it("parses a string JSON body for ordinary 4xx responses", () => {
    const error = axiosError(400, JSON.stringify({ message: "Bad input" }));

    expect(getQueryErrorMessage(error, FALLBACK)).toBe("Bad input");
  });

  it("returns the Error message for plain errors", () => {
    expect(getQueryErrorMessage(new Error("query failed"), FALLBACK)).toBe(
      "query failed",
    );
  });

  it("returns the fallback when nothing else applies", () => {
    expect(getQueryErrorMessage("not an error", FALLBACK)).toBe(FALLBACK);
  });
});

describe("canSurfacePayloadMessage", () => {
  it("blocks 401, 403 and 5xx statuses", () => {
    expect(canSurfacePayloadMessage(401)).toBe(false);
    expect(canSurfacePayloadMessage(403)).toBe(false);
    expect(canSurfacePayloadMessage(500)).toBe(false);
    expect(canSurfacePayloadMessage(599)).toBe(false);
  });

  it("allows other statuses", () => {
    expect(canSurfacePayloadMessage(400)).toBe(true);
    expect(canSurfacePayloadMessage(404)).toBe(true);
    expect(canSurfacePayloadMessage(422)).toBe(true);
  });
});
