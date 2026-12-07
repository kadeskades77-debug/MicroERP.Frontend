import { http, HttpResponse } from "msw";
import { screen, within } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { permissions } from "../../../../app/authorization";
import { apiSuccess } from "../../../../test/fixtures";
import { renderWithProviders } from "../../../../test/render";
import { server } from "../../../../test/server";
import { UserDetailPage } from "./UserDetailPage";

const USER_ID = "user-rc";

const detailUser = {
  id: USER_ID,
  userName: "jane",
  email: "jane@example.com",
  fullName: "Jane Doe",
  isActive: true,
  isLockedOut: false,
  employeeId: null,
  employeeName: null,
  // F-UGR3B-03: the DTO may claim roles the dedicated endpoint does not
  // return. The card must follow GET /UserRoles/user/{userId} only.
  roles: ["Operator"],
  directPermissionGroupKeys: [],
};

function installBaseHandlers() {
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
    http.get("*/UserRoles/roles", () => HttpResponse.json(apiSuccess([]))),
  );
}

async function renderPage(userPermissions: string[]) {
  await renderWithProviders(
    <Routes>
      <Route path="/admin/users/:userId" element={<UserDetailPage />} />
    </Routes>,
    { route: `/admin/users/${USER_ID}`, permissions: userPermissions },
  );
  await screen.findByRole("heading", { level: 1, name: "Jane Doe" });
}

function rolesCard() {
  return screen.getByRole("group", { name: "Roles" });
}

describe("UserDetailPage roles card (F-UGR3B-03 safe sourcing)", () => {
  it("shows a loading state inside the roles card while the endpoint is pending", async () => {
    installBaseHandlers();
    let releaseRoles!: () => void;
    const rolesGate = new Promise<void>((resolve) => {
      releaseRoles = resolve;
    });
    server.use(
      http.get(`*/UserRoles/user/${USER_ID}`, async () => {
        await rolesGate;
        return HttpResponse.json(
          apiSuccess([{ id: "role-operator", name: "Operator" }]),
        );
      }),
    );

    await renderPage([permissions.rolePermission.userRoleView]);

    const card = rolesCard();
    expect(within(card).getByRole("progressbar")).toBeInTheDocument();
    expect(within(card).queryByText("No roles assigned.")).not.toBeInTheDocument();

    releaseRoles();
    expect(await within(card).findByText("Operator")).toBeInTheDocument();
    expect(within(card).queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("shows the no-access state and never requests roles when the actor lacks userRoleView", async () => {
    installBaseHandlers();
    let rolesRequested = false;
    server.use(
      http.get(`*/UserRoles/user/${USER_ID}`, () => {
        rolesRequested = true;
        return HttpResponse.json(apiSuccess([]));
      }),
    );

    await renderPage([]);

    const card = rolesCard();
    expect(
      within(card).getByText("You do not have permission to view roles."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Manage Roles" }),
    ).not.toBeInTheDocument();
    // F-UGR3B-03: the DTO's roles array must not leak into the denied state.
    expect(screen.queryByText("Operator")).not.toBeInTheDocument();
    expect(within(card).queryByText("No roles assigned.")).not.toBeInTheDocument();
    expect(rolesRequested).toBe(false);
  });

  it("loads roles from GET /UserRoles/user/{userId} when access is granted", async () => {
    installBaseHandlers();
    let rolesRequested = false;
    server.use(
      http.get(`*/UserRoles/user/${USER_ID}`, () => {
        rolesRequested = true;
        return HttpResponse.json(
          apiSuccess([{ id: "role-operator", name: "Operator" }]),
        );
      }),
    );

    await renderPage([permissions.rolePermission.userRoleView]);

    const card = rolesCard();
    expect(await within(card).findByText("Operator")).toBeInTheDocument();
    expect(rolesRequested).toBe(true);
    expect(
      screen.getByRole("button", { name: "Manage Roles" }),
    ).toBeInTheDocument();
    expect(
      within(card).queryByText("You do not have permission to view roles."),
    ).not.toBeInTheDocument();
  });

  it("shows the real no-roles state for an empty endpoint response, even when the DTO lists roles", async () => {
    installBaseHandlers();
    server.use(
      http.get(`*/UserRoles/user/${USER_ID}`, () =>
        HttpResponse.json(apiSuccess([])),
      ),
    );

    await renderPage([permissions.rolePermission.userRoleView]);

    const card = rolesCard();
    expect(await within(card).findByText("No roles assigned.")).toBeInTheDocument();
    expect(within(card).queryByText("Operator")).not.toBeInTheDocument();
    expect(
      within(card).queryByText("You do not have permission to view roles."),
    ).not.toBeInTheDocument();
  });

  it("shows an error instead of a false no-roles state when the roles fetch fails", async () => {
    installBaseHandlers();
    server.use(
      http.get(`*/UserRoles/user/${USER_ID}`, () =>
        HttpResponse.json({ message: "boom" }, { status: 500 }),
      ),
    );

    await renderPage([permissions.rolePermission.userRoleView]);

    const card = rolesCard();
    expect(await within(card).findByText("Failed to load roles.")).toBeInTheDocument();
    expect(within(card).queryByText("No roles assigned.")).not.toBeInTheDocument();
    expect(within(card).queryByText("Operator")).not.toBeInTheDocument();
  });

  it("handles a missing userId without requesting any API", async () => {
    let detailRequested = false;
    let rolesRequested = false;
    server.use(
      http.get("*/Auth/users/*", () => {
        detailRequested = true;
        return HttpResponse.json(apiSuccess(detailUser));
      }),
      http.get("*/UserRoles/user/*", () => {
        rolesRequested = true;
        return HttpResponse.json(apiSuccess([]));
      }),
      http.get("*/UserRoles/roles", () => HttpResponse.json(apiSuccess([]))),
    );

    await renderWithProviders(
      <Routes>
        <Route path="/admin/users" element={<UserDetailPage />} />
      </Routes>,
      {
        route: "/admin/users",
        permissions: [permissions.rolePermission.userRoleView],
      },
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Failed to load users.",
    );
    expect(detailRequested).toBe(false);
    expect(rolesRequested).toBe(false);
  });
});
