import { renderHook, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { permissions } from "../../../app/authorization";
import { seedAuth } from "../../../test/auth";
import { makeUser } from "../../../test/fixtures";
import type { CurrentUser } from "../../auth/types/auth.types";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { useIsSuperAdminOrGroupMember } from "../hooks/useIsSuperAdminOrGroupMember";
import { RequireSuperAdmin } from "./RequireSuperAdmin";

function trackPermissionGroupRequests() {
  const state = { count: 0 };
  server.use(
    http.get("*/UserPermission/*", () => {
      state.count += 1;
      return HttpResponse.json({ success: true, message: "", data: [] });
    }),
  );
  return state;
}

async function renderPortal(user: CurrentUser) {
  return renderWithProviders(
    <Routes>
      <Route element={<RequireSuperAdmin />}>
        <Route path="/superadmin" element={<div>portal content</div>} />
      </Route>
      <Route path="*" element={<div>fallback</div>} />
    </Routes>,
    { route: "/superadmin", user },
  );
}

describe("RequireSuperAdmin portal gate", () => {
  it("grants access to a SuperAdmin role holder", async () => {
    await renderPortal(makeUser({ roles: ["SuperAdmin"] }));

    expect(await screen.findByText("portal content")).toBeInTheDocument();
  });

  it("grants portal access to the promote capability", async () => {
    await renderPortal(
      makeUser({ permissions: [permissions.superAdmin.promote] }),
    );

    expect(await screen.findByText("portal content")).toBeInTheDocument();
  });

  it("grants portal access to the manage promoters capability", async () => {
    await renderPortal(
      makeUser({ permissions: [permissions.superAdmin.managePromoters] }),
    );

    expect(await screen.findByText("portal content")).toBeInTheDocument();
  });

  it("denies a user without the SuperAdmin role or capabilities", async () => {
    await renderPortal(makeUser({ roles: [], permissions: [] }));

    expect(
      await screen.findByText("Access denied", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.queryByText("portal content")).not.toBeInTheDocument();
  });

  it("issues no permission-group request for a denied user", async () => {
    const requests = trackPermissionGroupRequests();

    await renderPortal(makeUser({ roles: [], permissions: [] }));

    expect(
      await screen.findByText("Access denied", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(requests.count).toBe(0);
  });

  it("shows no loading state for an unauthorized user", async () => {
    await renderPortal(makeUser({ roles: [], permissions: [] }));

    expect(
      await screen.findByText("Access denied", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
  });
});

describe("useIsSuperAdminOrGroupMember", () => {
  it("grants access for the SuperAdmin role", async () => {
    await seedAuth(makeUser({ roles: ["SuperAdmin"] }));

    const { result } = renderHook(() => useIsSuperAdminOrGroupMember());

    expect(result.current.hasAccess).toBe(true);
    expect(result.current.isRoleSuperAdmin).toBe(true);
    expect(result.current.isLoading).toBe(false);
  });

  it("grants access for the promote capability", async () => {
    await seedAuth(
      makeUser({ roles: [], permissions: [permissions.superAdmin.promote] }),
    );

    const { result } = renderHook(() => useIsSuperAdminOrGroupMember());

    expect(result.current.hasAccess).toBe(true);
    expect(result.current.hasCapability).toBe(true);
    expect(result.current.isLoading).toBe(false);
  });

  it("grants access for the manage promoters capability", async () => {
    await seedAuth(
      makeUser({
        roles: [],
        permissions: [permissions.superAdmin.managePromoters],
      }),
    );

    const { result } = renderHook(() => useIsSuperAdminOrGroupMember());

    expect(result.current.hasAccess).toBe(true);
    expect(result.current.hasCapability).toBe(true);
    expect(result.current.isLoading).toBe(false);
  });

  it("denies a user without role or capabilities without any loading", async () => {
    await seedAuth(makeUser({ roles: [], permissions: [] }));

    const { result } = renderHook(() => useIsSuperAdminOrGroupMember());

    expect(result.current.hasAccess).toBe(false);
    expect(result.current.isRoleSuperAdmin).toBe(false);
    expect(result.current.hasCapability).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });

  it("issues no permission-group request", async () => {
    const requests = trackPermissionGroupRequests();
    await seedAuth(makeUser({ roles: [], permissions: [] }));

    renderHook(() => useIsSuperAdminOrGroupMember());

    expect(requests.count).toBe(0);
  });
});
