import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { permissions } from "../../../app/authorization";
import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { useLeavePolicy } from "../hooks/useLeavePolicies";
import { LeavePolicyDetailPage } from "../pages/LeavePolicyDetailPage";
import { UpdateLeavePolicyPage } from "../pages/UpdateLeavePolicyPage";
import { isValidPolicyId } from "./leavePolicyApi";

const POLICY_WIRE = {
  id: 1,
  leaveTypeId: 1,
  leaveType: "Annual",
  daysPerMonth: 2.5,
  maximumDaysPerYear: 30,
  maximumDaysPerRequest: 2.5,
  allowNegativeBalance: true,
  maxNegativeDays: 5,
  requiresBalance: true,
  isActive: true,
};

const INVALID_ID_MESSAGE = "Invalid leave policy id.";

describe("isValidPolicyId", () => {
  it.each([1, 9, 2_147_483_647])("accepts %i", (value) => {
    expect(isValidPolicyId(value)).toBe(true);
  });

  it.each([
    0,
    -1,
    -9,
    -2_147_483_648,
    1.5,
    -1.5,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    Number.MAX_SAFE_INTEGER + 2,
  ])("rejects %i", (value) => {
    expect(isValidPolicyId(value)).toBe(false);
  });
});

describe("consumers load positive ids", () => {
  it("useLeavePolicy issues the request for a positive id", async () => {
    let calls = 0;
    server.use(
      http.get("*/leave-policies/1", () => {
        calls += 1;
        return HttpResponse.json(apiSuccess(POLICY_WIRE));
      }),
    );

    function HookProbe() {
      const { isSuccess, isError } = useLeavePolicy(1);
      const state = isSuccess ? "success" : isError ? "error" : "loading";
      return <span data-testid="state">{state}</span>;
    }

    await renderWithProviders(<HookProbe />);

    await waitFor(
      () =>
        expect(screen.getByTestId("state")).toHaveTextContent("success"),
      { timeout: 5000 },
    );
    expect(calls).toBe(1);
  });

  it("UpdateLeavePolicyPage loads a positive id instead of the invalid-id error", async () => {
    let calls = 0;
    server.use(
      http.get("*/leave-policies/1", () => {
        calls += 1;
        return HttpResponse.json(apiSuccess(POLICY_WIRE));
      }),
    );

    await renderWithProviders(
      <Routes>
        <Route
          path="/leave-policies/:id/edit"
          element={<UpdateLeavePolicyPage />}
        />
      </Routes>,
      {
        route: "/leave-policies/1/edit",
        permissions: [permissions.leavePolicy.update],
      },
    );

    expect(
      await screen.findByRole("button", { name: "Save" }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.queryByText(INVALID_ID_MESSAGE)).not.toBeInTheDocument();
    await waitFor(() => expect(calls).toBe(1));
  });

  it("LeavePolicyDetailPage loads a positive id instead of the invalid-id error", async () => {
    let calls = 0;
    server.use(
      http.get("*/leave-policies/1", () => {
        calls += 1;
        return HttpResponse.json(apiSuccess(POLICY_WIRE));
      }),
    );

    await renderWithProviders(
      <Routes>
        <Route
          path="/leave-policies/:id"
          element={<LeavePolicyDetailPage />}
        />
      </Routes>,
      {
        route: "/leave-policies/1",
        permissions: [permissions.leavePolicy.view],
      },
    );

    expect(
      await screen.findByRole(
        "heading",
        { name: "Leave Policy Details", level: 1 },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(INVALID_ID_MESSAGE)).not.toBeInTheDocument();
    await waitFor(() => expect(calls).toBe(1));
  });
});

describe("consumers reject negative ids", () => {
  it("UpdateLeavePolicyPage shows the invalid-id error without fetching", async () => {
    let calls = 0;
    server.use(
      http.get("*/leave-policies/-1", () => {
        calls += 1;
        return HttpResponse.json(apiSuccess(POLICY_WIRE));
      }),
    );

    await renderWithProviders(
      <Routes>
        <Route
          path="/leave-policies/:id/edit"
          element={<UpdateLeavePolicyPage />}
        />
      </Routes>,
      {
        route: "/leave-policies/-1/edit",
        permissions: [permissions.leavePolicy.update],
      },
    );

    expect(
      await screen.findByText(INVALID_ID_MESSAGE, {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(calls).toBe(0);
  });
});
