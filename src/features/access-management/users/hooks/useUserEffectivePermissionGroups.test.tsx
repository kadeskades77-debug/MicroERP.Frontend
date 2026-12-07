import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { apiSuccess } from "../../../../test/fixtures";
import { server } from "../../../../test/server";
import type { EffectivePermissionGroupDto } from "../types/user.types";
import { useUserEffectivePermissionGroups } from "./useUserEffectivePermissionGroups";

const USER_ID = "user-effective-groups";

const GROUPS: EffectivePermissionGroupDto[] = [
  {
    permissionGroupId: 1,
    key: "Operations",
    name: "Operations",
    source: "Direct",
  },
  {
    permissionGroupId: 2,
    key: "Payroll",
    name: "Payroll",
    source: "RoleDerived",
  },
  {
    permissionGroupId: 3,
    key: "Finance",
    name: "Finance",
    source: "Both",
  },
];

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  }
  return Wrapper;
}

describe("useUserEffectivePermissionGroups", () => {
  it("fetches GET /UserPermission/{userId}/groups/effective and maps the DTO list", async () => {
    let requestedPath = "";
    server.use(
      http.get(
        `*/UserPermission/${USER_ID}/groups/effective`,
        ({ request }) => {
          requestedPath = new URL(request.url).pathname;
          return HttpResponse.json(apiSuccess(GROUPS));
        },
      ),
    );

    const { result } = renderHook(
      () => useUserEffectivePermissionGroups(USER_ID),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(requestedPath).toContain(
      `/UserPermission/${USER_ID}/groups/effective`,
    );
    expect(result.current.data?.data).toEqual(GROUPS);
    expect(
      (result.current.data?.data ?? []).map((group) => group.source),
    ).toEqual(["Direct", "RoleDerived", "Both"]);
  });

  it("never issues a request when the userId is empty", async () => {
    let requested = false;
    server.use(
      http.get("*/UserPermission/*/groups/effective", () => {
        requested = true;
        return HttpResponse.json(apiSuccess([]));
      }),
    );

    const { result } = renderHook(
      () => useUserEffectivePermissionGroups(""),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.fetchStatus).toBe("idle"));
    await new Promise((resolve) => setTimeout(resolve, 25));

    expect(requested).toBe(false);
    expect(result.current.fetchStatus).toBe("idle");
  });

  it("stays idle when the caller disables the query", async () => {
    let requested = false;
    server.use(
      http.get(`*/UserPermission/${USER_ID}/groups/effective`, () => {
        requested = true;
        return HttpResponse.json(apiSuccess([]));
      }),
    );

    const { result } = renderHook(
      () => useUserEffectivePermissionGroups(USER_ID, false),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.fetchStatus).toBe("idle"));
    await new Promise((resolve) => setTimeout(resolve, 25));

    expect(requested).toBe(false);
    expect(result.current.isError).toBe(false);
  });

  it("surfaces a failed effective-groups response as an error", async () => {
    server.use(
      http.get(`*/UserPermission/${USER_ID}/groups/effective`, () =>
        HttpResponse.json(
          { success: false, message: "Forbidden" },
          { status: 403 },
        ),
      ),
    );

    const { result } = renderHook(
      () => useUserEffectivePermissionGroups(USER_ID),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeTruthy();
  });
});
