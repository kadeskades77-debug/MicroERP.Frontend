import { http, HttpResponse } from "msw";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { permissions } from "../../../../app/authorization";
import type { CurrentUser } from "../../../auth/types/auth.types";
import { apiSuccess, makeUser } from "../../../../test/fixtures";
import { renderWithProviders } from "../../../../test/render";
import { server } from "../../../../test/server";
import { ManagePermissionGroupsDialog } from "./ManagePermissionGroupsDialog";

vi.mock("../../../auth/utils/tokenClaims", () => ({
  getAuthenticatedUserId: () => "actor-1",
}));

const ACTOR_ID = "actor-1";
const TARGET_ID = "user-1";

const catalog = [
  {
    id: 1,
    name: "Operations",
    key: "Operations",
    description: null,
    isSystem: false,
    isRequired: false,
  },
  {
    id: 2,
    name: "Payroll",
    key: "Payroll",
    description: null,
    isSystem: false,
    isRequired: false,
  },
  {
    id: 3,
    name: "Finance",
    key: "Finance",
    description: null,
    isSystem: false,
    isRequired: false,
  },
  {
    id: 4,
    name: "SuperAdmin",
    key: "SuperAdmin",
    description: null,
    isSystem: true,
    isRequired: false,
  },
];

function installHandlers(actorKeys: string[], targetKeys: string[]) {
  server.use(
    http.get("*/PermissionGroups", () =>
      HttpResponse.json(apiSuccess(catalog)),
    ),
    http.get(`*/UserPermission/${TARGET_ID}`, () =>
      HttpResponse.json(apiSuccess(targetKeys)),
    ),
    http.get(`*/UserPermission/${ACTOR_ID}`, () =>
      HttpResponse.json(apiSuccess(actorKeys)),
    ),
  );
}

async function renderDialog(user: CurrentUser) {
  await renderWithProviders(
    <ManagePermissionGroupsDialog
      open
      userId={TARGET_ID}
      userName="Target User"
      onClose={() => undefined}
    />,
    { user },
  );
  await screen.findByText("Current Groups");
}

function availableSection(): HTMLElement | null {
  const label = screen.queryByText("Available Groups");
  return label ? (label.parentElement as HTMLElement) : null;
}

function currentSection(): HTMLElement {
  const label = screen.getByText("Current Groups");
  return label.parentElement as HTMLElement;
}

function actorUser(
  extraPermissions: string[] = [],
  roles: string[] = [],
): CurrentUser {
  return makeUser({
    permissions: [
      permissions.rolePermission.userPermissionGroupAssignUsers,
      ...extraPermissions,
    ],
    roles,
  });
}

describe("ManagePermissionGroupsDialog assignment options visibility (E4)", () => {
  it("offers only directly-held ordinary groups to an ordinary AssignUsers actor", async () => {
    installHandlers(["Operations"], ["Finance"]);
    await renderDialog(actorUser());

    const available = availableSection();
    expect(available).not.toBeNull();
    expect(within(available as HTMLElement).getByText("Operations")).toBeInTheDocument();
    expect(
      within(available as HTMLElement).queryByText("Payroll"),
    ).not.toBeInTheDocument();
    expect(
      within(available as HTMLElement).queryByText("Finance"),
    ).not.toBeInTheDocument();

    const current = currentSection();
    expect(within(current).getByText("Finance")).toBeInTheDocument();
    expect(within(current).queryByText("Operations")).not.toBeInTheDocument();

    expect(screen.queryByText("SuperAdmin")).not.toBeInTheDocument();
  });

  it("turns a selected available option into the assign action", async () => {
    installHandlers(["Operations"], ["Finance"]);
    await renderDialog(actorUser());

    await userEvent.click(
      within(availableSection() as HTMLElement).getByText("Operations"),
    );
    expect(
      await screen.findByRole("button", { name: "Assign Groups" }),
    ).toBeInTheDocument();
  });

  it("shows no options for an actor without direct membership (role-inherited membership does not count)", async () => {
    installHandlers([], ["Finance"]);
    await renderDialog(actorUser());

    expect(screen.queryByText("Available Groups")).not.toBeInTheDocument();
    expect(screen.queryByText("Operations")).not.toBeInTheDocument();
    expect(screen.queryByText("Payroll")).not.toBeInTheDocument();
  });

  it("shows no assignment UI without UserPermissionGroup.AssignUsers", async () => {
    installHandlers(["Operations"], ["Finance"]);
    await renderDialog(
      makeUser({
        permissions: [permissions.rolePermission.userPermissionGroupView],
        roles: [],
      }),
    );

    expect(screen.queryByText("Available Groups")).not.toBeInTheDocument();
    expect(screen.queryByText("Operations")).not.toBeInTheDocument();
  });

  it("offers ordinary groups to a role-based SuperAdmin holding AssignUsers", async () => {
    installHandlers([], ["Finance"]);
    await renderDialog(actorUser([], ["SuperAdmin"]));

    const available = availableSection();
    expect(available).not.toBeNull();
    expect(within(available as HTMLElement).getByText("Operations")).toBeInTheDocument();
    expect(within(available as HTMLElement).getByText("Payroll")).toBeInTheDocument();
    expect(
      within(available as HTMLElement).queryByText("SuperAdmin"),
    ).not.toBeInTheDocument();
  });

  it("denies SuperAdmin bypass to a role-less actor holding the direct SuperAdmin group", async () => {
    installHandlers(["SuperAdmin"], ["Finance"]);
    await renderDialog(actorUser());

    expect(screen.queryByText("Available Groups")).not.toBeInTheDocument();
    expect(screen.queryByText("Operations")).not.toBeInTheDocument();
    expect(screen.queryByText("Payroll")).not.toBeInTheDocument();
    expect(screen.queryByText("SuperAdmin")).not.toBeInTheDocument();
  });

  it("grants no SuperAdmin bypass to a capability-only holder", async () => {
    installHandlers([], ["Finance"]);
    await renderDialog(
      actorUser([
        permissions.superAdmin.promote,
        permissions.superAdmin.managePromoters,
      ]),
    );

    expect(screen.queryByText("Available Groups")).not.toBeInTheDocument();
    expect(screen.queryByText("Operations")).not.toBeInTheDocument();
    expect(screen.queryByText("Payroll")).not.toBeInTheDocument();
  });

  it("shows no assignment UI to a role-based SuperAdmin without AssignUsers", async () => {
    installHandlers([], ["Finance"]);
    await renderDialog(
      makeUser({ permissions: [], roles: ["SuperAdmin"] }),
    );

    expect(screen.queryByText("Available Groups")).not.toBeInTheDocument();
    expect(screen.queryByText("Operations")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Assign Groups" }),
    ).not.toBeInTheDocument();
  });
});
