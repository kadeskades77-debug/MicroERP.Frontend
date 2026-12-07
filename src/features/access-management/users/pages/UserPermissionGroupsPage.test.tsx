import { http, HttpResponse } from "msw";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { permissions } from "../../../../app/authorization";
import type { CurrentUser } from "../../../auth/types/auth.types";
import { apiSuccess, makeUser } from "../../../../test/fixtures";
import { renderWithProviders } from "../../../../test/render";
import { server } from "../../../../test/server";
import type { EffectivePermissionGroupDto } from "../types/user.types";
import { UserDetailPage } from "./UserDetailPage";
import { UserPermissionGroupsPage } from "./UserPermissionGroupsPage";

vi.mock("../../../auth/utils/tokenClaims", () => ({
  getAuthenticatedUserId: () => "actor-1",
}));

const TARGET_ID = "user-9";
const ACTOR_ID = "actor-1";

const targetUser = {
  id: TARGET_ID,
  userName: "jane",
  email: "jane@example.com",
  fullName: "Jane Doe",
  isActive: true,
  isLockedOut: false,
  employeeId: null,
  employeeName: null,
  roles: ["Operator"],
  directPermissionGroupKeys: [],
};

const catalog = [
  {
    id: 1,
    name: "Operations",
    key: "Operations",
    description: null,
    isSystem: false,
    isRequired: false,
    permissions: ["Order.View", "Order.Create"],
  },
  {
    id: 2,
    name: "Payroll",
    key: "Payroll",
    description: null,
    isSystem: false,
    isRequired: false,
    permissions: ["Payroll.View"],
  },
  {
    id: 3,
    name: "SuperAdmin",
    key: "SuperAdmin",
    description: null,
    isSystem: true,
    isRequired: false,
    permissions: ["*"],
  },
];

type JsonHttpResponse = ReturnType<typeof HttpResponse.json>;

interface HandlerState {
  catalogRequested: boolean;
  assignedRequested: boolean;
  effectiveRequested: boolean;
  actorEffectiveRequested: boolean;
  deleteRequests: string[];
  postBody: { userId?: string; permissionGroupKeys?: string[] } | null;
}

interface HandlerOptions {
  targetKeys?: string[];
  actorKeys?: string[];
  groups?: typeof catalog;
  effectiveGroups?: EffectivePermissionGroupDto[];
  actorEffectiveGroups?: EffectivePermissionGroupDto[];
  assignedHandler?: () => JsonHttpResponse;
  catalogHandler?: () => JsonHttpResponse;
  actorHandler?: () => JsonHttpResponse;
  effectiveHandler?: () => JsonHttpResponse | Promise<JsonHttpResponse>;
  actorEffectiveHandler?: () => JsonHttpResponse | Promise<JsonHttpResponse>;
}

function installHandlers(options: HandlerOptions = {}): HandlerState {
  const state: HandlerState = {
    catalogRequested: false,
    assignedRequested: false,
    effectiveRequested: false,
    actorEffectiveRequested: false,
    deleteRequests: [],
    postBody: null,
  };

  server.use(
    http.get(`*/Auth/users/${TARGET_ID}`, () =>
      HttpResponse.json(apiSuccess(targetUser)),
    ),
    http.get("*/PermissionGroups", () => {
      state.catalogRequested = true;
      return options.catalogHandler
        ? options.catalogHandler()
        : HttpResponse.json(apiSuccess(options.groups ?? catalog));
    }),
    http.get(`*/UserPermission/${TARGET_ID}`, () => {
      state.assignedRequested = true;
      return options.assignedHandler
        ? options.assignedHandler()
        : HttpResponse.json(apiSuccess(options.targetKeys ?? []));
    }),
    http.get(`*/UserPermission/${TARGET_ID}/groups/effective`, () => {
      state.effectiveRequested = true;
      if (options.effectiveHandler) {
        return options.effectiveHandler();
      }
      const keys = options.targetKeys ?? [];
      return HttpResponse.json(
        apiSuccess(
          options.effectiveGroups ??
            keys.map((key, index) => ({
              permissionGroupId: index + 1,
              key,
              name:
                catalog.find((group) => group.key === key)?.name ?? key,
              source: "Direct" as const,
            })),
        ),
      );
    }),
    http.get(`*/UserPermission/${TARGET_ID}/effective`, () =>
      HttpResponse.json(apiSuccess([])),
    ),
    http.get(`*/UserPermission/${ACTOR_ID}`, () =>
      options.actorHandler
        ? options.actorHandler()
        : HttpResponse.json(apiSuccess(options.actorKeys ?? [])),
    ),
    http.get(
      `*/UserPermission/${ACTOR_ID}/groups/effective`,
      () => {
        state.actorEffectiveRequested = true;
        if (options.actorEffectiveHandler) {
          return options.actorEffectiveHandler();
        }
        const keys = options.actorKeys ?? [];
        return HttpResponse.json(
          apiSuccess(
            options.actorEffectiveGroups ??
              keys.map((key, index) => ({
                permissionGroupId: index + 1,
                key,
                name:
                  catalog.find((group) => group.key === key)?.name ?? key,
                source: "Direct" as const,
              })),
          ),
        );
      },
    ),
    http.delete(`*/UserPermission/${TARGET_ID}/groups/:key`, ({ params }) => {
      state.deleteRequests.push(String(params.key));
      return HttpResponse.json(apiSuccess(null));
    }),
    http.post("*/UserPermission", async ({ request }) => {
      state.postBody = (await request.json()) as HandlerState["postBody"];
      return HttpResponse.json(apiSuccess(null));
    }),
  );

  return state;
}

async function renderPage(user: CurrentUser): Promise<void> {
  await renderWithProviders(
    <Routes>
      <Route
        path="/admin/users/:userId/permission-groups"
        element={<UserPermissionGroupsPage />}
      />
    </Routes>,
    {
      route: `/admin/users/${TARGET_ID}/permission-groups`,
      user,
    },
  );
}

function section(name: string): HTMLElement {
  return screen.getByRole("group", { name });
}

function forbidden(): JsonHttpResponse {
  return HttpResponse.json(
    { success: false, message: "Forbidden" },
    { status: 403 },
  );
}

function assignedViewUser(extra: string[] = []): CurrentUser {
  return makeUser({
    permissions: [
      permissions.rolePermission.userPermissionGroupView,
      ...extra,
    ],
  });
}

describe("UserPermissionGroupsPage permission-gated queries (UGR-2)", () => {
  it("shows assigned groups and skips the catalog request without PermissionGroup.View", async () => {
    const state = installHandlers({ targetKeys: ["Operations"] });
    await renderPage(assignedViewUser());

    expect(
      await screen.findByRole("button", { name: "Operations — Permissions" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "You do not have permission to view the permission group catalog.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "You do not have permission to view this user's information.",
      ),
    ).toBeInTheDocument();
    expect(state.catalogRequested).toBe(false);
    expect(state.effectiveRequested).toBe(false);
    expect(state.assignedRequested).toBe(true);
  });

  it("shows the catalog and skips the assigned request without UserPermissionGroup.View", async () => {
    const state = installHandlers({ targetKeys: ["Operations"] });
    await renderPage(
      makeUser({
        permissions: [permissions.rolePermission.permissionGroupView],
      }),
    );

    expect(
      await screen.findByText(
        "You do not have permission to view this user's assigned permission groups.",
      ),
    ).toBeInTheDocument();
      expect(await within(section("Available Groups")).findByText("Operations")).toBeInTheDocument();
      expect(state.assignedRequested).toBe(false);
      expect(state.effectiveRequested).toBe(false);
    });

  it("keeps an assigned key that is missing from the catalog visible with a fallback note", async () => {
    installHandlers({ targetKeys: ["GhostGroup"] });
    await renderPage(assignedViewUser([permissions.rolePermission.permissionGroupView]));

    expect(await screen.findByText("GhostGroup")).toBeInTheDocument();
    expect(
      await screen.findByText(
        "This group was not found in the catalog — showing the raw key.",
      ),
    ).toBeInTheDocument();
  });
});

describe("UserPermissionGroupsPage assignment options (D-1)", () => {
  it("offers only directly-held ordinary groups to an ordinary AssignUsers actor", async () => {
    installHandlers({ targetKeys: [], actorKeys: ["Operations"] });
    await renderPage(
      assignedViewUser([
        permissions.rolePermission.userPermissionGroupAssignUsers,
        permissions.rolePermission.permissionGroupView,
      ]),
    );

    const catalogSection = section("Available Groups");
    expect(
      (await within(catalogSection).findAllByText("Operations")).length,
    ).toBeGreaterThan(0);
    expect(within(catalogSection).queryAllByText("Payroll")).toHaveLength(0);
    expect(within(catalogSection).queryAllByText("SuperAdmin")).toHaveLength(0);
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(
      screen.queryByRole("button", { name: "Assign Groups" }),
    ).not.toBeInTheDocument();
  });

  it("offers ordinary groups to a role-based SuperAdmin while hiding protected keys", async () => {
    installHandlers({ targetKeys: [], actorKeys: [] });
    await renderPage(
      makeUser({
        permissions: [
          permissions.rolePermission.userPermissionGroupView,
          permissions.rolePermission.userPermissionGroupAssignUsers,
          permissions.rolePermission.permissionGroupView,
        ],
        roles: ["SuperAdmin"],
      }),
    );

    const catalogSection = section("Available Groups");
    expect(
      (await within(catalogSection).findAllByText("Operations")).length,
    ).toBeGreaterThan(0);
    expect(within(catalogSection).getAllByText("Payroll").length).toBeGreaterThan(0);
    expect(within(catalogSection).queryAllByText("SuperAdmin")).toHaveLength(0);
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
  });

  it("shows no assignment UI to a role-based SuperAdmin without AssignUsers", async () => {
    installHandlers({ targetKeys: [], actorKeys: [] });
    await renderPage(
      makeUser({
        permissions: [
          permissions.rolePermission.userPermissionGroupView,
          permissions.rolePermission.permissionGroupView,
        ],
        roles: ["SuperAdmin"],
      }),
    );

    expect(
      await within(section("Available Groups")).findByText("Operations"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Assign Groups" }),
    ).not.toBeInTheDocument();
  });

  it("hides assignment and removal options when the ownership scope cannot be verified", async () => {
    installHandlers({
      targetKeys: ["Operations"],
      actorHandler: forbidden,
      actorEffectiveHandler: forbidden,
    });
    await renderPage(
      assignedViewUser([
        permissions.rolePermission.userPermissionGroupAssignUsers,
        permissions.rolePermission.userPermissionGroupDelete,
        permissions.rolePermission.permissionGroupView,
      ]),
    );

    const chip = await within(section("Current Groups")).findByRole("button", {
      name: "Operations — Permissions",
    });
    expect(chip.querySelector(".MuiChip-deleteIcon")).toBeNull();

    const ownershipNote =
      "Your permissions do not allow verifying group ownership, so assignment and removal options are hidden.";
    expect((await screen.findAllByText(ownershipNote))).toHaveLength(2);
    expect(
      screen.getByText("No groups are currently available to assign."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });
});

describe("UserPermissionGroupsPage assignment and removal flow (D-1)", () => {
  it("assigns a selected group and shows its permissions in the inspector", async () => {
    const state = installHandlers({ targetKeys: [], actorKeys: ["Operations"] });
    await renderPage(
      assignedViewUser([
        permissions.rolePermission.userPermissionGroupAssignUsers,
        permissions.rolePermission.permissionGroupView,
      ]),
    );

    const checkbox = await screen.findByRole("checkbox");
    expect(checkbox).not.toBeChecked();
    await userEvent.click(checkbox);

    const assignButton = await screen.findByRole("button", {
      name: "Assign Groups",
    });

    const inspector = await screen.findByRole("group", { name: "Permissions" });
    expect(within(inspector).getByText("Order.View")).toBeInTheDocument();
    expect(within(inspector).getByText("Order.Create")).toBeInTheDocument();
    expect(within(inspector).queryByText("Payroll.View")).not.toBeInTheDocument();

    await userEvent.click(assignButton);
    await waitFor(() =>
      expect(state.postBody).toMatchObject({
        userId: TARGET_ID,
        permissionGroupKeys: ["Operations"],
      }),
    );
  });

  it("allows removing an assigned group the actor owns", async () => {
    const state = installHandlers({
      targetKeys: ["Operations"],
      actorKeys: ["Operations"],
    });
    await renderPage(
      assignedViewUser([
        permissions.rolePermission.userPermissionGroupDelete,
        permissions.rolePermission.permissionGroupView,
      ]),
    );

    const chip = await within(section("Current Groups")).findByRole("button", {
      name: "Operations — Permissions",
    });
    const deleteIcon = chip.querySelector(".MuiChip-deleteIcon");
    expect(deleteIcon).not.toBeNull();

    fireEvent.click(deleteIcon as Element);
    await waitFor(() =>
      expect(state.deleteRequests).toContain("Operations"),
    );
  });

  it("allows removal when the actor owns the group only through a role", async () => {
    const state = installHandlers({
      targetKeys: ["Operations"],
      actorKeys: [],
      actorEffectiveGroups: [
        {
          permissionGroupId: 1,
          key: "Operations",
          name: "Operations",
          source: "RoleDerived",
        },
      ],
    });
    await renderPage(
      assignedViewUser([
        permissions.rolePermission.userPermissionGroupDelete,
        permissions.rolePermission.permissionGroupView,
      ]),
    );

    const chip = await within(section("Current Groups")).findByRole("button", {
      name: "Operations — Permissions",
    });
    const deleteIcon = chip.querySelector(".MuiChip-deleteIcon");
    expect(deleteIcon).not.toBeNull();
    expect(state.actorEffectiveRequested).toBe(true);

    fireEvent.click(deleteIcon as Element);
    await waitFor(() =>
      expect(state.deleteRequests).toContain("Operations"),
    );
  });

  it("hides removal for an assigned group the actor does not own", async () => {
    installHandlers({
      targetKeys: ["Operations"],
      actorKeys: ["Payroll"],
    });
    await renderPage(
      assignedViewUser([
        permissions.rolePermission.userPermissionGroupDelete,
        permissions.rolePermission.permissionGroupView,
      ]),
    );

    const chip = await within(section("Current Groups")).findByRole("button", {
      name: "Operations — Permissions",
    });
    expect(chip.querySelector(".MuiChip-deleteIcon")).toBeNull();
  });
});

describe("UserPermissionGroupsPage forbidden responses (F-9)", () => {
  it("treats a 403 effective-groups response as an error, not an empty list", async () => {
    installHandlers({ effectiveHandler: forbidden });
    await renderPage(
      assignedViewUser([permissions.identity.userView]),
    );

    expect(
      await screen.findByText(
        "You do not have permission to view this user's assigned permission groups.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("No permission groups assigned."),
    ).not.toBeInTheDocument();
  });

  it("treats a 403 catalog response as an error, not an empty list", async () => {
    installHandlers({ catalogHandler: forbidden });
    await renderPage(
      makeUser({
        permissions: [permissions.rolePermission.permissionGroupView],
      }),
    );

    expect(
      await screen.findByText(
        "You do not have permission to view the permission group catalog.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText("No permission groups found")).not.toBeInTheDocument();
  });
});

describe("UserPermissionGroupsPage effective groups display (EPG)", () => {
  it("renders each effective group once with its EN source badge", async () => {
    const state = installHandlers({
      effectiveGroups: [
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
      ],
    });
    await renderPage(
      assignedViewUser([permissions.identity.userView]),
    );

    expect(
      await screen.findByRole("button", {
        name: "Operations — Permissions",
      }),
    ).toBeInTheDocument();
    expect(state.effectiveRequested).toBe(true);
    expect(screen.getByText("Direct")).toBeInTheDocument();
    expect(
      screen.getByLabelText("Operations — Direct"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Payroll — Permissions" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Role-derived")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Finance — Permissions" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Both")).toBeInTheDocument();
  });

  it("renders the Arabic source badges when the language is Arabic", async () => {
    installHandlers({
      effectiveGroups: [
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
      ],
    });
    await renderWithProviders(
      <Routes>
        <Route
          path="/admin/users/:userId/permission-groups"
          element={<UserPermissionGroupsPage />}
        />
      </Routes>,
      {
        route: `/admin/users/${TARGET_ID}/permission-groups`,
        user: assignedViewUser([permissions.identity.userView]),
        language: "ar",
      },
    );

    expect(await screen.findByText("مباشر")).toBeInTheDocument();
    expect(screen.getByText("مشتق من الدور")).toBeInTheDocument();
    expect(screen.getByText("كلاهما")).toBeInTheDocument();
  });

  it("renders a duplicated effective group only once", async () => {
    installHandlers({
      effectiveGroups: [
        {
          permissionGroupId: 7,
          key: "Operations",
          name: "Operations",
          source: "Direct",
        },
        {
          permissionGroupId: 7,
          key: "Operations",
          name: "Operations",
          source: "Direct",
        },
      ],
    });
    await renderPage(
      assignedViewUser([permissions.identity.userView]),
    );

    expect(
      await screen.findByRole("button", {
        name: "Operations — Permissions",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", {
        name: "Operations — Permissions",
      }),
    ).toHaveLength(1);
    expect(screen.getAllByText("Direct")).toHaveLength(1);
  });

  it("offers removal only for Direct memberships, never for RoleDerived or Both", async () => {
    installHandlers({
      effectiveGroups: [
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
      ],
      actorKeys: ["Operations", "Payroll", "Finance"],
    });
    await renderPage(
      assignedViewUser([
        permissions.identity.userView,
        permissions.rolePermission.userPermissionGroupDelete,
        permissions.rolePermission.permissionGroupView,
      ]),
    );

    const current = section("Current Groups");
    const directChip = await within(current).findByRole("button", {
      name: "Operations — Permissions",
    });
    expect(directChip.querySelector(".MuiChip-deleteIcon")).not.toBeNull();

    const roleChip = within(current).getByRole("button", {
      name: "Payroll — Permissions",
    });
    expect(roleChip.querySelector(".MuiChip-deleteIcon")).toBeNull();

    const bothChip = within(current).getByRole("button", {
      name: "Finance — Permissions",
    });
    expect(bothChip.querySelector(".MuiChip-deleteIcon")).toBeNull();
  });

  it("shows the empty state when the user has no effective groups", async () => {
    installHandlers({ effectiveGroups: [] });
    await renderPage(
      assignedViewUser([permissions.identity.userView]),
    );

    expect(
      await screen.findByText("No permission groups assigned."),
    ).toBeInTheDocument();
  });

  it("shows the section spinner while the effective groups query is pending", async () => {
    installHandlers({
      effectiveHandler: () =>
        new Promise<JsonHttpResponse>(() => {}),
    });
    await renderPage(
      assignedViewUser([permissions.identity.userView]),
    );

    expect(await screen.findByRole("progressbar")).toBeInTheDocument();
  });
});

describe("UserPermissionGroupsPage authorization contract (EPG-A)", () => {
  it("pins the frontend permission strings to the backend policy keys", () => {
    expect(permissions.identity.userView).toBe("Identity.User.View");
    expect(permissions.rolePermission.userPermissionGroupView).toBe(
      "RolePermission.UserPermissionGroup.View",
    );
    expect(permissions.identity.userView).not.toBe(
      permissions.rolePermission.userPermissionGroupView,
    );
  });

  it("requests effective groups when the actor holds Identity.User.View", async () => {
    const state = installHandlers({ effectiveGroups: [] });
    await renderPage(
      assignedViewUser([permissions.identity.userView]),
    );

    expect(
      await screen.findByText("No permission groups assigned."),
    ).toBeInTheDocument();
    expect(state.effectiveRequested).toBe(true);
  });

  it("falls back to the direct list without Identity.User.View and never calls the effective endpoint", async () => {
    const state = installHandlers({ targetKeys: ["Operations"] });
    await renderPage(assignedViewUser());

    expect(
      await screen.findByRole("button", {
        name: "Operations — Permissions",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Direct")).toBeInTheDocument();
    expect(state.assignedRequested).toBe(true);
    expect(state.effectiveRequested).toBe(false);
  });

  it("shows the section access-denied state without UserPermissionGroup.View", async () => {
    const state = installHandlers({ effectiveGroups: [] });
    await renderPage(
      makeUser({ permissions: [permissions.identity.userView] }),
    );

    expect(
      await screen.findByText(
        "You do not have permission to view this user's assigned permission groups.",
      ),
    ).toBeInTheDocument();
    expect(state.effectiveRequested).toBe(false);
    expect(state.assignedRequested).toBe(false);
  });
});

function PathProbe() {
  const location = useLocation();
  return <div data-testid="path-probe">{location.pathname}</div>;
}

describe("UserDetailPage permission-groups page entry point (UGR-2)", () => {
  it("shows the entry to a UserPermissionGroup.View-only actor and navigates", async () => {
    installHandlers();
    await renderWithProviders(
      <Routes>
        <Route path="/admin/users/:userId" element={<UserDetailPage />} />
        <Route
          path="/admin/users/:userId/permission-groups"
          element={<PathProbe />}
        />
      </Routes>,
      {
        route: `/admin/users/${TARGET_ID}`,
        user: assignedViewUser(),
      },
    );

    await screen.findByRole("heading", { level: 1, name: "Jane Doe" });

    const entry = await screen.findByRole("button", {
      name: "Permission Groups Page",
    });
    expect(
      screen.queryByRole("button", { name: "Manage Groups" }),
    ).not.toBeInTheDocument();

    await userEvent.click(entry);
    expect(await screen.findByTestId("path-probe")).toHaveTextContent(
      `/admin/users/${TARGET_ID}/permission-groups`,
    );
  });

  it("hides both entry points from an actor without either permission", async () => {
    installHandlers();
    await renderWithProviders(
      <Routes>
        <Route path="/admin/users/:userId" element={<UserDetailPage />} />
        <Route
          path="/admin/users/:userId/permission-groups"
          element={<PathProbe />}
        />
      </Routes>,
      {
        route: `/admin/users/${TARGET_ID}`,
        user: makeUser({ permissions: [] }),
      },
    );

    await screen.findByRole("heading", { level: 1, name: "Jane Doe" });

    expect(
      screen.queryByRole("button", { name: "Permission Groups Page" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Manage Groups" }),
    ).not.toBeInTheDocument();
  });
});
