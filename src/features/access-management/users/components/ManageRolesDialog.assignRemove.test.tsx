import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

const VIEW = permissions.rolePermission.userRoleView;
const ASSIGN = permissions.rolePermission.userRoleAssignUsers;
const DELETE = permissions.rolePermission.userRoleDelete;

const OPERATOR = { id: "role-operator", name: "Operator" };
const PAYROLL = { id: "role-payroll", name: "Payroll" };
const SUPER_ADMIN = { id: "role-superadmin", name: "SuperAdmin" };
const PROMOTER = { id: "role-promoter", name: "SuperAdminPromoter" };

interface MutationState {
  assignCalls: number;
  removeCalls: number;
  actorRolesRequested: boolean;
  lastAssignBody: unknown;
  lastRemoveBody: unknown;
}

function installBaseHandlers(
  currentRoles: { id: string; name: string }[],
  availableRoles: { id: string; name: string }[] = [],
  actorRoles: { id: string; name: string }[] = [],
): MutationState {
  const state: MutationState = {
    assignCalls: 0,
    removeCalls: 0,
    actorRolesRequested: false,
    lastAssignBody: null,
    lastRemoveBody: null,
  };
  server.use(
    http.get("*/UserRoles/roles", () =>
      HttpResponse.json(apiSuccess(availableRoles)),
    ),
    http.get(`*/UserRoles/user/${TARGET_USER_ID}`, () =>
      HttpResponse.json(apiSuccess(currentRoles)),
    ),
    http.get("*/UserRoles/user/actor-1", () => {
      state.actorRolesRequested = true;
      return HttpResponse.json(apiSuccess(actorRoles));
    }),
    http.post(`*/UserRoles/${TARGET_USER_ID}/assign`, async ({ request }) => {
      state.assignCalls += 1;
      state.lastAssignBody = await request.json();
      return HttpResponse.json(apiSuccess(null));
    }),
    http.post(`*/UserRoles/${TARGET_USER_ID}/remove`, async ({ request }) => {
      state.removeCalls += 1;
      state.lastRemoveBody = await request.json();
      return HttpResponse.json(apiSuccess(null));
    }),
  );
  return state;
}

async function renderDialog(
  user: ReturnType<typeof makeUser>,
  onClose = vi.fn(),
) {
  const view = await renderWithProviders(
    <ManageRolesDialog
      open
      userId={TARGET_USER_ID}
      userName={TARGET_USER_NAME}
      onClose={onClose}
    />,
    { user },
  );
  await screen.findByText(TARGET_USER_NAME, {}, { timeout: 5000 });
  return { onClose, queryClient: view.queryClient };
}

function deleteIconFor(roleName: string): Element | null {
  const label = screen.getByText(roleName);
  const chip = label.closest(".MuiChip-root");
  return chip?.querySelector(".MuiChip-deleteIcon") ?? null;
}

async function selectAndAssign(roleName: string) {
  await userEvent.click(screen.getByText(roleName));
  await userEvent.click(screen.getByRole("button", { name: "Assign Roles" }));
}

describe("ManageRolesDialog assignment and removal", () => {
  it("assigns a selected role, toasts success, and clears the selection", async () => {
    const state = installBaseHandlers([], [PAYROLL, OPERATOR]);
    await renderDialog(
      makeUser({ roles: ["SuperAdmin"], permissions: [VIEW, ASSIGN] }),
    );

    await selectAndAssign("Payroll");

    // Assert the toast by text: the open Dialog marks the snackbar's
    // portal aria-hidden, so role-based queries do not match it.
    expect(await screen.findByText("Roles assigned successfully.")).toBeInTheDocument();
    await waitFor(() => expect(state.assignCalls).toBe(1));
    expect(state.lastAssignBody).toEqual({ roleIds: ["role-payroll"] });
    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: "Assign Roles" }),
      ).not.toBeInTheDocument(),
    );
  });

  it("surfaces the backend message when assignment fails with HTTP 400", async () => {
    installBaseHandlers([], [PAYROLL]);
    let assignCalls = 0;
    server.use(
      http.post(`*/UserRoles/${TARGET_USER_ID}/assign`, () => {
        assignCalls += 1;
        return HttpResponse.json(
          {
            success: false,
            message: "At least one role is required.",
            data: null,
          },
          { status: 400 },
        );
      }),
    );
    await renderDialog(
      makeUser({ roles: ["SuperAdmin"], permissions: [VIEW, ASSIGN] }),
    );

    await selectAndAssign("Payroll");

    expect(
      await screen.findByText("At least one role is required."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Roles assigned successfully.")).not.toBeInTheDocument();
    await waitFor(() => expect(assignCalls).toBe(1));
  });

  it("falls back to the authorization message on HTTP 403 without a message body", async () => {
    installBaseHandlers([], [PAYROLL]);
    let assignCalls = 0;
    server.use(
      http.post(`*/UserRoles/${TARGET_USER_ID}/assign`, () => {
        assignCalls += 1;
        return HttpResponse.json(
          { title: "Forbidden", status: 403 },
          { status: 403 },
        );
      }),
    );
    await renderDialog(
      makeUser({ roles: ["SuperAdmin"], permissions: [VIEW, ASSIGN] }),
    );

    await selectAndAssign("Payroll");

    expect(
      await screen.findByText("You are not authorized to perform this action."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Roles assigned successfully.")).not.toBeInTheDocument();
    await waitFor(() => expect(assignCalls).toBe(1));
  });

  it("never shows a success toast when the API answers success:false with HTTP 200", async () => {
    installBaseHandlers([], [PAYROLL]);
    server.use(
      http.post(`*/UserRoles/${TARGET_USER_ID}/assign`, () =>
        HttpResponse.json({
          success: false,
          message: "Role assignment was rejected.",
          data: null,
        }),
      ),
    );
    await renderDialog(
      makeUser({ roles: ["SuperAdmin"], permissions: [VIEW, ASSIGN] }),
    );

    await selectAndAssign("Payroll");

    expect(
      await screen.findByText("Role assignment was rejected."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Roles assigned successfully.")).not.toBeInTheDocument();
  });

  it("removes an unprotected role and toasts success", async () => {
    const state = installBaseHandlers([OPERATOR, PAYROLL], [], [OPERATOR]);
    await renderDialog(makeUser({ permissions: [VIEW, DELETE] }));

    expect(state.actorRolesRequested).toBe(true);
    const icon = deleteIconFor("Operator");
    expect(icon).not.toBeNull();
    await userEvent.click(icon!);

    expect(await screen.findByText("Role removed successfully.")).toBeInTheDocument();
    await waitFor(() => expect(state.removeCalls).toBe(1));
    expect(state.lastRemoveBody).toEqual({ roleIds: ["role-operator"] });
  });

  it("hides the removal control for a role the actor does not personally hold", async () => {
    installBaseHandlers([OPERATOR, PAYROLL], [], [PAYROLL]);
    await renderDialog(makeUser({ permissions: [VIEW, DELETE] }));

    expect(deleteIconFor("Operator")).toBeNull();
    expect(deleteIconFor("Payroll")).not.toBeNull();
  });

  it("surfaces the authorization message when removal fails with HTTP 401", async () => {
    installBaseHandlers([OPERATOR], [], [OPERATOR]);
    let removeCalls = 0;
    server.use(
      http.post(`*/UserRoles/${TARGET_USER_ID}/remove`, () => {
        removeCalls += 1;
        return HttpResponse.json({ title: "Unauthorized", status: 401 }, { status: 401 });
      }),
    );
    await renderDialog(makeUser({ permissions: [VIEW, DELETE] }));

    const icon = deleteIconFor("Operator");
    expect(icon).not.toBeNull();
    await userEvent.click(icon!);

    expect(
      await screen.findByText("You are not authorized to perform this action."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Role removed successfully.")).not.toBeInTheDocument();
    await waitFor(() => expect(removeCalls).toBe(1));
  });

  it("omits delete affordances for the protected SuperAdmin and SuperAdminPromoter roles", async () => {
    installBaseHandlers(
      [SUPER_ADMIN, PROMOTER, OPERATOR],
      [],
      [SUPER_ADMIN, PROMOTER, OPERATOR],
    );
    await renderDialog(makeUser({ permissions: [VIEW, DELETE] }));

    expect(deleteIconFor("SuperAdmin")).toBeNull();
    expect(deleteIconFor("SuperAdminPromoter")).toBeNull();
    expect(deleteIconFor("Operator")).not.toBeNull();
  });

  it("lets a SuperAdmin remove an ordinary role without fetching the actor scope", async () => {
    const state = installBaseHandlers([OPERATOR], []);
    await renderDialog(
      makeUser({ roles: ["SuperAdmin"], permissions: [VIEW, DELETE] }),
    );

    expect(state.actorRolesRequested).toBe(false);
    expect(deleteIconFor("Operator")).not.toBeNull();
  });

  it("does not expose removal controls when the actor-role scope fails", async () => {
    installBaseHandlers([OPERATOR], []);
    server.use(
      http.get("*/UserRoles/user/actor-1", () =>
        HttpResponse.json({ message: "boom" }, { status: 500 }),
      ),
    );
    await renderDialog(makeUser({ permissions: [VIEW, DELETE] }));

    expect(await screen.findByText("Failed to load roles.")).toBeInTheDocument();
    expect(deleteIconFor("Operator")).toBeNull();
  });

  it("does not expose removal controls while the actor-role scope is loading", async () => {
    installBaseHandlers([OPERATOR], []);
    server.use(
      http.get(
        "*/UserRoles/user/actor-1",
        () => new Promise<ReturnType<typeof HttpResponse.json>>(() => {}),
      ),
    );
    await renderWithProviders(
      <ManageRolesDialog
        open
        userId={TARGET_USER_ID}
        userName={TARGET_USER_NAME}
        onClose={vi.fn()}
      />,
      { user: makeUser({ permissions: [VIEW, DELETE] }) },
    );

    expect(await screen.findByRole("progressbar")).toBeInTheDocument();
    expect(screen.queryByText("Operator")).not.toBeInTheDocument();
  });

  it("shows no delete affordances when the actor lacks userRoleDelete", async () => {
    installBaseHandlers([OPERATOR], []);
    await renderDialog(makeUser({ permissions: [VIEW] }));

    expect(deleteIconFor("Operator")).toBeNull();
  });

  it("closes on cancel without sending any mutation request", async () => {
    const state = installBaseHandlers([], [PAYROLL]);
    const { onClose } = await renderDialog(
      makeUser({ roles: ["SuperAdmin"], permissions: [VIEW, ASSIGN] }),
    );

    await userEvent.click(screen.getByText("Payroll"));
    expect(screen.getByRole("button", { name: "Assign Roles" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(state.assignCalls).toBe(0);
    expect(state.removeCalls).toBe(0);
  });

  it("does not invalidate queries when a mutation fails", async () => {
    installBaseHandlers([], [PAYROLL]);
    server.use(
      http.post(`*/UserRoles/${TARGET_USER_ID}/assign`, () =>
        HttpResponse.json({ message: "boom" }, { status: 500 }),
      ),
    );
    const { queryClient } = await renderDialog(
      makeUser({ roles: ["SuperAdmin"], permissions: [VIEW, ASSIGN] }),
    );
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    await selectAndAssign("Payroll");

    expect(await screen.findByText("boom")).toBeInTheDocument();
    expect(invalidateSpy).not.toHaveBeenCalled();
  });

  it("shows a load error instead of a false empty state when the roles query fails", async () => {
    server.use(
      http.get("*/UserRoles/roles", () => HttpResponse.json(apiSuccess([]))),
      http.get(`*/UserRoles/user/${TARGET_USER_ID}`, () =>
        HttpResponse.json({ message: "boom" }, { status: 500 }),
      ),
      http.get("*/UserRoles/user/actor-1", () =>
        HttpResponse.json(apiSuccess([])),
      ),
    );
    await renderDialog(makeUser({ permissions: [VIEW, DELETE] }));

    expect(await screen.findByText("Failed to load roles.")).toBeInTheDocument();
    expect(screen.queryByText("No data available")).not.toBeInTheDocument();
  });
});
