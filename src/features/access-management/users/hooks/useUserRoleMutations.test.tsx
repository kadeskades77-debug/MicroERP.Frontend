import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { apiSuccess } from "../../../../test/fixtures";
import { server } from "../../../../test/server";
import { userKeys } from "../query-keys";
import {
  useAssignUserRoles,
  useRemoveUserRoles,
  useReplaceUserRoles,
} from "./useUserRoleMutations";

const USER_ID = "user-hooks";

const EMPTY_RESULT = {
  success: false,
  message: "At least one role is required.",
  data: null,
};

function createTestClient() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  }
  return { queryClient, Wrapper };
}

interface HookCase {
  name: string;
  hook: () => ReturnType<typeof useAssignUserRoles>;
  endpoint: string;
  method: "post" | "put";
  variables: { userId: string; roleIds: string[] };
}

const cases: HookCase[] = [
  {
    name: "useAssignUserRoles",
    hook: useAssignUserRoles,
    endpoint: `*/UserRoles/${USER_ID}/assign`,
    method: "post",
    variables: { userId: USER_ID, roleIds: ["role-a"] },
  },
  {
    name: "useRemoveUserRoles",
    hook: useRemoveUserRoles,
    endpoint: `*/UserRoles/${USER_ID}/remove`,
    method: "post",
    variables: { userId: USER_ID, roleIds: ["role-a"] },
  },
  {
    name: "useReplaceUserRoles",
    hook: useReplaceUserRoles,
    endpoint: "*/UserRoles/replace",
    method: "put",
    variables: { userId: USER_ID, roleIds: ["role-a"] },
  },
];

function requestHandler(
  method: "post" | "put",
  endpoint: string,
  onRequest: () => Response | Promise<Response>,
) {
  return method === "put"
    ? http.put(endpoint, onRequest)
    : http.post(endpoint, onRequest);
}

describe.each(cases)("$name mutation contract", ({ hook, endpoint, method }) => {
  const emptyVariables = { userId: USER_ID, roleIds: [] };

  it("returns the empty-payload rejection without calling the API", async () => {
    let apiCalled = false;
    server.use(
      requestHandler(method, endpoint, () => {
        apiCalled = true;
        return HttpResponse.json(apiSuccess(null));
      }),
    );
    const { Wrapper } = createTestClient();
    const { result } = renderHook(() => hook(), { wrapper: Wrapper });

    await expect(
      result.current.mutateAsync(emptyVariables),
    ).resolves.toEqual(EMPTY_RESULT);
    expect(apiCalled).toBe(false);
  });

  it("passes a successful API result through and invalidates the role caches", async () => {
    server.use(
      requestHandler(method, endpoint, () => HttpResponse.json(apiSuccess(null))),
    );
    const { queryClient, Wrapper } = createTestClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    const { result } = renderHook(() => hook(), { wrapper: Wrapper });

    const outcome = await result.current.mutateAsync({
      userId: USER_ID,
      roleIds: ["role-a"],
    });

    expect(outcome).toEqual({ success: true, message: "", data: null });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: userKeys.roles(USER_ID),
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: userKeys.detail(USER_ID),
    });
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: userKeys.effectivePermissions(USER_ID),
    });
  });

  it("propagates an API failure without invalidating the caches", async () => {
    server.use(
      requestHandler(method, endpoint, () =>
        HttpResponse.json({ message: "boom" }, { status: 500 }),
      ),
    );
    const { queryClient, Wrapper } = createTestClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    const { result } = renderHook(() => hook(), { wrapper: Wrapper });

    await expect(
      result.current.mutateAsync({ userId: USER_ID, roleIds: ["role-a"] }),
    ).rejects.toThrow();
    expect(invalidateSpy).not.toHaveBeenCalled();
  });
});

describe("useRemoveUserRoles effective permission groups invalidation", () => {
  it("invalidates effectivePermissionGroups for the affected user on success", async () => {
    server.use(
      http.post(`*/UserRoles/${USER_ID}/remove`, () =>
        HttpResponse.json(apiSuccess(null)),
      ),
    );
    const { queryClient, Wrapper } = createTestClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    const { result } = renderHook(() => useRemoveUserRoles(), {
      wrapper: Wrapper,
    });

    await result.current.mutateAsync({
      userId: USER_ID,
      roleIds: ["role-a"],
    });

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: userKeys.effectivePermissionGroups(USER_ID),
    });
  });

  it("does not invalidate effectivePermissionGroups when removal fails", async () => {
    server.use(
      http.post(`*/UserRoles/${USER_ID}/remove`, () =>
        HttpResponse.json({ message: "boom" }, { status: 500 }),
      ),
    );
    const { queryClient, Wrapper } = createTestClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    const { result } = renderHook(() => useRemoveUserRoles(), {
      wrapper: Wrapper,
    });

    await expect(
      result.current.mutateAsync({
        userId: USER_ID,
        roleIds: ["role-a"],
      }),
    ).rejects.toThrow();

    expect(invalidateSpy).not.toHaveBeenCalledWith({
      queryKey: userKeys.effectivePermissionGroups(USER_ID),
    });
  });
});
