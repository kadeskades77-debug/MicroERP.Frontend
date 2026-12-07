import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { permissions } from "../authorization";
import { renderWithProviders } from "../../test/render";
import { ProtectedRoute } from "./ProtectedRoute";
import { RequirePermission } from "./RequirePermission";

describe("ProtectedRoute", () => {
  it("redirects unauthenticated users to /login", async () => {
    await renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>login page</div>} />
        <Route element={<ProtectedRoute />}>
          <Route
            path="/protected"
            element={<div>secret content</div>}
          />
        </Route>
      </Routes>,
      { route: "/protected", user: null },
    );

    expect(await screen.findByText("login page")).toBeInTheDocument();
    expect(
      screen.queryByText("secret content"),
    ).not.toBeInTheDocument();
  });

  it("renders the protected outlet for authenticated users", async () => {
    await renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>login page</div>} />
        <Route element={<ProtectedRoute />}>
          <Route
            path="/protected"
            element={<div>secret content</div>}
          />
        </Route>
      </Routes>,
      {
        route: "/protected",
        permissions: [permissions.employeeEvaluation.view],
      },
    );

    expect(
      await screen.findByText("secret content"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("login page"),
    ).not.toBeInTheDocument();
  });
});

describe("RequirePermission", () => {
  it("renders children when the permission is granted", async () => {
    await renderWithProviders(
      <RequirePermission
        permission={permissions.employeeEvaluation.view}
      >
        <div>overview content</div>
      </RequirePermission>,
      { permissions: [permissions.employeeEvaluation.view] },
    );

    expect(
      await screen.findByText("overview content"),
    ).toBeInTheDocument();
  });

  it("renders the access-denied card when the permission is missing", async () => {
    await renderWithProviders(
      <RequirePermission
        permission={permissions.employeeEvaluation.view}
      >
        <div>overview content</div>
      </RequirePermission>,
      { permissions: [] },
    );

    expect(
      await screen.findByText(
        "You do not have permission to access this page.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("overview content"),
    ).not.toBeInTheDocument();
  });
});
