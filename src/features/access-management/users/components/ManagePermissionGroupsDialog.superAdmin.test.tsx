import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { permissions } from "../../../../app/authorization";
import { apiSuccess, makeUser } from "../../../../test/fixtures";
import { renderWithProviders } from "../../../../test/render";
import { server } from "../../../../test/server";
import { ManagePermissionGroupsDialog } from "./ManagePermissionGroupsDialog";

vi.mock("../../../auth/utils/tokenClaims", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("../../../auth/utils/tokenClaims")
  >()),
  getAuthenticatedUserId: () => "actor-1",
}));

const TARGET_USER_ID = "user-1";
const TARGET_USER_NAME = "Target User";

const ASSIGN_PERMISSION =
  permissions.rolePermission.userPermissionGroupAssignUsers;

const catalogGroups = [
  {
    id: 1,
    name: "Payroll",
    key: "Payroll",
    description: null,
    isSystem: false,
    isRequired: false,
  },
  {
    id: 2,
    name: "Operations",
    key: "Operations",
    description: null,
    isSystem: false,
    isRequired: false,
  },
  {
    id: 3,
    name: "SuperAdmin",
    key: "SuperAdmin",
    description: null,
    isSystem: true,
    isRequired: false,
  },
];

function installHandlers(actorGroupKeys: string[]) {
  const state = { actorGroupsRequested: false };
  server.use(
    http.get("*/PermissionGroups", () =>
      HttpResponse.json(apiSuccess(catalogGroups)),
    ),
    http.get(`*/UserPermission/${TARGET_USER_ID}`, () =>
      HttpResponse.json(apiSuccess<string[]>([])),
    ),
    http.get("*/UserPermission/actor-1", () => {
      state.actorGroupsRequested = true;
      return HttpResponse.json(apiSuccess(actorGroupKeys));
    }),
  );
  return state;
}

async function renderDialog(user: ReturnType<typeof makeUser>) {
  await renderWithProviders(
    <ManagePermissionGroupsDialog
      open
      userId={TARGET_USER_ID}
      userName={TARGET_USER_NAME}
      onClose={vi.fn()}
    />,
    { user },
  );
  await screen.findByText(TARGET_USER_NAME, {}, { timeout: 5000 });
}

describe("ManagePermissionGroupsDialog SuperAdmin detection (E8)", () => {
  it("denies SuperAdmin bypass for direct SuperAdmin group membership without the SuperAdmin role", async () => {
    const state = installHandlers(["SuperAdmin"]);
    await renderDialog(makeUser({ permissions: [ASSIGN_PERMISSION] }));

    expect(state.actorGroupsRequested).toBe(true);
    expect(screen.queryByText("Available Groups")).not.toBeInTheDocument();
    expect(screen.queryByText("Payroll")).not.toBeInTheDocument();
    expect(screen.queryByText("Operations")).not.toBeInTheDocument();
    expect(screen.queryByText("SuperAdmin")).not.toBeInTheDocument();
  });

  it("keeps SuperAdmin role membership behavior intact and skips the actor groups query", async () => {
    const state = installHandlers(["SuperAdmin"]);
    await renderDialog(
      makeUser({ roles: ["SuperAdmin"], permissions: [ASSIGN_PERMISSION] }),
    );

    expect(state.actorGroupsRequested).toBe(false);
    expect(screen.getByText("Available Groups")).toBeInTheDocument();
    expect(screen.getByText("Payroll")).toBeInTheDocument();
    expect(screen.getByText("Operations")).toBeInTheDocument();
    expect(screen.queryByText("SuperAdmin")).not.toBeInTheDocument();
  });

  it("does not grant an ownership bypass to a capability-only user", async () => {
    installHandlers(["Payroll"]);
    await renderDialog(
      makeUser({
        permissions: [
          ASSIGN_PERMISSION,
          permissions.superAdmin.promote,
          permissions.superAdmin.managePromoters,
        ],
      }),
    );

    expect(screen.getByText("Available Groups")).toBeInTheDocument();
    expect(screen.getByText("Payroll")).toBeInTheDocument();
    expect(screen.queryByText("Operations")).not.toBeInTheDocument();
    expect(screen.queryByText("SuperAdmin")).not.toBeInTheDocument();
  });

  it("shows only directly owned options for an ordinary actor owning Payroll only", async () => {
    installHandlers(["Payroll"]);
    await renderDialog(makeUser({ permissions: [ASSIGN_PERMISSION] }));

    expect(screen.getByText("Available Groups")).toBeInTheDocument();
    expect(screen.getByText("Payroll")).toBeInTheDocument();
    expect(screen.queryByText("Operations")).not.toBeInTheDocument();
    expect(screen.queryByText("SuperAdmin")).not.toBeInTheDocument();
  });

  it("hides assignment options from an actor without the assignment permission", async () => {
    const state = installHandlers([]);
    await renderDialog(
      makeUser({
        permissions: [permissions.rolePermission.userPermissionGroupView],
      }),
    );

    expect(state.actorGroupsRequested).toBe(false);
    expect(screen.queryByText("Available Groups")).not.toBeInTheDocument();
    expect(screen.queryByText("Payroll")).not.toBeInTheDocument();
  });
});
