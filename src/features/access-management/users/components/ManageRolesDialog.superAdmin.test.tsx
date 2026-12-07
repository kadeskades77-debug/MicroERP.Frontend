import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { permissions } from "../../../../app/authorization";
import { apiSuccess, makeUser } from "../../../../test/fixtures";
import { renderWithProviders } from "../../../../test/render";
import { server } from "../../../../test/server";
import { ManageRolesDialog } from "./ManageRolesDialog";

vi.mock("../../../auth/utils/tokenClaims", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("../../../auth/utils/tokenClaims")
  >()),
  getAuthenticatedUserId: () => "actor-1",
}));

const TARGET_USER_ID = "user-1";
const TARGET_USER_NAME = "Target User";

const ASSIGN_PERMISSION = permissions.rolePermission.userRoleAssignUsers;

const availableRoles = [
  { id: "role-payroll", name: "Payroll" },
  { id: "role-operator", name: "Operator" },
  { id: "role-superadmin", name: "SuperAdmin" },
];

function installHandlers(
  actorRoles: { id: string; name: string }[],
  actorGroupKeys: string[],
) {
  const state = { actorRolesRequested: false, actorGroupsRequested: false };
  server.use(
    http.get("*/UserRoles/roles", () =>
      HttpResponse.json(apiSuccess(availableRoles)),
    ),
    http.get(`*/UserRoles/user/${TARGET_USER_ID}`, () =>
      HttpResponse.json(apiSuccess([])),
    ),
    http.get("*/UserRoles/user/actor-1", () => {
      state.actorRolesRequested = true;
      return HttpResponse.json(apiSuccess(actorRoles));
    }),
    http.get("*/UserPermission/actor-1", () => {
      state.actorGroupsRequested = true;
      return HttpResponse.json(apiSuccess(actorGroupKeys));
    }),
  );
  return state;
}

async function renderDialog(user: ReturnType<typeof makeUser>) {
  await renderWithProviders(
    <ManageRolesDialog
      open
      userId={TARGET_USER_ID}
      userName={TARGET_USER_NAME}
      onClose={vi.fn()}
    />,
    { user },
  );
  await screen.findByText(TARGET_USER_NAME, {}, { timeout: 5000 });
}

describe("ManageRolesDialog SuperAdmin detection (E8)", () => {
  it("denies SuperAdmin bypass for direct SuperAdmin group membership without the SuperAdmin role", async () => {
    const state = installHandlers([], ["SuperAdmin"]);
    await renderDialog(makeUser({ permissions: [ASSIGN_PERMISSION] }));

    expect(state.actorRolesRequested).toBe(true);
    expect(state.actorGroupsRequested).toBe(false);
    expect(screen.queryByText("Available Roles")).not.toBeInTheDocument();
    expect(screen.queryByText("Payroll")).not.toBeInTheDocument();
    expect(screen.queryByText("Operator")).not.toBeInTheDocument();
    expect(screen.queryByText("SuperAdmin")).not.toBeInTheDocument();
  });

  it("keeps SuperAdmin role membership behavior intact and skips the actor scope queries", async () => {
    const state = installHandlers([], ["SuperAdmin"]);
    await renderDialog(
      makeUser({ roles: ["SuperAdmin"], permissions: [ASSIGN_PERMISSION] }),
    );

    expect(state.actorRolesRequested).toBe(false);
    expect(state.actorGroupsRequested).toBe(false);
    expect(screen.getByText("Available Roles")).toBeInTheDocument();
    expect(screen.getByText("Payroll")).toBeInTheDocument();
    expect(screen.getByText("Operator")).toBeInTheDocument();
    expect(screen.queryByText("SuperAdmin")).not.toBeInTheDocument();
  });

  it("does not grant an ownership bypass to a capability-only user", async () => {
    const state = installHandlers(
      [{ id: "role-operator", name: "Operator" }],
      [],
    );
    await renderDialog(
      makeUser({
        permissions: [
          ASSIGN_PERMISSION,
          permissions.superAdmin.promote,
          permissions.superAdmin.managePromoters,
        ],
      }),
    );

    expect(state.actorRolesRequested).toBe(true);
    expect(state.actorGroupsRequested).toBe(false);
    expect(screen.getByText("Available Roles")).toBeInTheDocument();
    expect(screen.getByText("Operator")).toBeInTheDocument();
    expect(screen.queryByText("Payroll")).not.toBeInTheDocument();
    expect(screen.queryByText("SuperAdmin")).not.toBeInTheDocument();
  });

  it("shows only directly owned options for an ordinary actor owning Payroll only", async () => {
    const state = installHandlers(
      [{ id: "role-payroll", name: "Payroll" }],
      [],
    );
    await renderDialog(makeUser({ permissions: [ASSIGN_PERMISSION] }));

    expect(state.actorRolesRequested).toBe(true);
    expect(state.actorGroupsRequested).toBe(false);
    expect(screen.getByText("Available Roles")).toBeInTheDocument();
    expect(screen.getByText("Payroll")).toBeInTheDocument();
    expect(screen.queryByText("Operator")).not.toBeInTheDocument();
    expect(screen.queryByText("SuperAdmin")).not.toBeInTheDocument();
  });

  it("hides assignment options from an actor without the assignment permission", async () => {
    const state = installHandlers([], []);
    await renderDialog(
      makeUser({ permissions: [permissions.rolePermission.userRoleView] }),
    );

    expect(state.actorRolesRequested).toBe(false);
    expect(state.actorGroupsRequested).toBe(false);
    expect(screen.queryByText("Available Roles")).not.toBeInTheDocument();
    expect(screen.queryByText("Payroll")).not.toBeInTheDocument();
  });
});
