import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { permissions } from "../../../../app/authorization";
import { apiSuccess } from "../../../../test/fixtures";
import { renderWithProviders } from "../../../../test/render";
import { server } from "../../../../test/server";
import { UserDetailPage } from "./UserDetailPage";

const USER_ID = "user-e3";

const detailUser = {
  id: USER_ID,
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

const catalogGroup = {
  id: 1,
  name: "Operations",
  key: "Operations",
  description: null,
  isSystem: false,
  permissions: [],
};

function installHandlers() {
  const state = { catalogRequested: false };
  server.use(
    http.get(`*/Auth/users/${USER_ID}`, () =>
      HttpResponse.json(apiSuccess(detailUser)),
    ),
    http.get(`*/UserPermission/${USER_ID}/effective`, () =>
      HttpResponse.json(apiSuccess([])),
    ),
    http.get(`*/UserPermission/${USER_ID}`, () =>
      HttpResponse.json(apiSuccess([])),
    ),
    http.get("*/PermissionGroups", () => {
      state.catalogRequested = true;
      return HttpResponse.json(apiSuccess([catalogGroup]));
    }),
  );
  return state;
}

async function renderUserDetailPage(userPermissions: string[]) {
  await renderWithProviders(
    <Routes>
      <Route path="/admin/users/:userId" element={<UserDetailPage />} />
    </Routes>,
    { route: `/admin/users/${USER_ID}`, permissions: userPermissions },
  );
  await screen.findByRole("heading", { level: 1, name: "Jane Doe" });
}

describe("UserDetailPage permission groups dialog gate (E3 listing contract)", () => {
  it("pins the gate constant to the backend listing policy key", () => {
    expect(permissions.rolePermission.permissionGroupView).toBe(
      "RolePermission.PermissionGroup.View",
    );
    expect(permissions.rolePermission.permissionGroupView).not.toBe(
      permissions.rolePermission.userPermissionGroupView,
    );
  });

  it("shows the dialog entry point when the actor holds the listing permission", async () => {
    installHandlers();
    await renderUserDetailPage([
      permissions.rolePermission.permissionGroupView,
    ]);

    expect(
      await screen.findByRole("button", { name: "Manage Groups" }),
    ).toBeInTheDocument();
  });

  it("lets the actor open the dialog and fetch the group catalog", async () => {
    const state = installHandlers();
    await renderUserDetailPage([
      permissions.rolePermission.permissionGroupView,
    ]);

    await userEvent.click(
      await screen.findByRole("button", { name: "Manage Groups" }),
    );

    expect(
      await screen.findByText("Manage Permission Groups"),
    ).toBeInTheDocument();

    await waitFor(() => expect(state.catalogRequested).toBe(true));
  });

  it("hides the dialog entry point from an actor without the listing permission", async () => {
    installHandlers();
    await renderUserDetailPage([]);

    expect(
      screen.queryByRole("button", { name: "Manage Groups" }),
    ).not.toBeInTheDocument();
  });

  it("hides the dialog entry point from an assignment-only actor (the E3 mismatch class)", async () => {
    installHandlers();
    await renderUserDetailPage([
      permissions.rolePermission.userPermissionGroupView,
      permissions.rolePermission.userPermissionGroupAssignUsers,
    ]);

    expect(
      screen.queryByRole("button", { name: "Manage Groups" }),
    ).not.toBeInTheDocument();
  });
});
