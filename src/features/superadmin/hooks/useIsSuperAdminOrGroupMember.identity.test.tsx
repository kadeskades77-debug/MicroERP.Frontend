import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { permissions } from "../../../app/authorization";
import { seedAuth } from "../../../test/auth";
import { makeUser } from "../../../test/fixtures";
import { useIsSuperAdminOrGroupMember } from "./useIsSuperAdminOrGroupMember";

// P6.3 identity contract: only the SuperAdmin Role establishes SuperAdmin
// identity. The capability permissions (SuperAdmin.Promote,
// SuperAdmin.ManagePromoters) grant portal access only, and legacy
// SuperAdmin group membership (ordinary permissions, no role, no
// capability) grants neither identity nor portal access.
describe("useIsSuperAdminOrGroupMember identity vs portal access", () => {
  it("grants portal access to a promote-only actor without SuperAdmin identity", async () => {
    await seedAuth(
      makeUser({
        roles: [],
        permissions: [permissions.superAdmin.promote],
      }),
    );

    const { result } = renderHook(() => useIsSuperAdminOrGroupMember());

    expect(result.current.hasAccess).toBe(true);
    expect(result.current.hasCapability).toBe(true);
    expect(result.current.isRoleSuperAdmin).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });

  it("grants portal access to a manage-promoters-only actor without SuperAdmin identity", async () => {
    await seedAuth(
      makeUser({
        roles: [],
        permissions: [permissions.superAdmin.managePromoters],
      }),
    );

    const { result } = renderHook(() => useIsSuperAdminOrGroupMember());

    expect(result.current.hasAccess).toBe(true);
    expect(result.current.hasCapability).toBe(true);
    expect(result.current.isRoleSuperAdmin).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });

  it("denies a legacy SuperAdmin group member with neither identity nor portal access", async () => {
    // Legacy generic SuperAdmin group membership resolves to ordinary
    // permissions only: the SuperAdmin.* capabilities are never linked
    // into that group and the membership is not a Role.
    await seedAuth(
      makeUser({
        roles: [],
        permissions: [
          permissions.employee.view,
          permissions.employeeEvaluation.view,
        ],
      }),
    );

    const { result } = renderHook(() => useIsSuperAdminOrGroupMember());

    expect(result.current.hasAccess).toBe(false);
    expect(result.current.isRoleSuperAdmin).toBe(false);
    expect(result.current.hasCapability).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });
});
