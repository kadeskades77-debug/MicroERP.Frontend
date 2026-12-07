import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

const ACTOR_ID = "actor-1";
const TARGET_ID = "user-1";

const DELETE_PERMISSION =
  permissions.rolePermission.userPermissionGroupDelete;
const VIEW_PERMISSION = permissions.rolePermission.userPermissionGroupView;

const BULK_LABEL_EN = "Remove All Optional Groups";
const BULK_TITLE_EN = "Remove all optional groups?";
const SUCCESS_TOAST_EN = "Optional permission groups removed successfully.";
const FORBIDDEN_EN = "You do not have permission to perform this action.";
const FORBIDDEN_AR = "ليس لديك صلاحية لتنفيذ هذا الإجراء.";
const BULK_LABEL_AR = "إزالة جميع المجموعات الاختيارية";
const BULK_TITLE_AR = "إزالة جميع المجموعات الاختيارية؟";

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
    name: "Base",
    key: "Base",
    description: null,
    isSystem: true,
    isRequired: true,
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

interface ActorEffectiveGroup {
  key: string;
  source: "Direct" | "RoleDerived" | "Both";
}

interface BulkState {
  deleteCalls: number;
  targetGroupGets: number;
  actorGroupGets: number;
}

function installHandlers(
  actorKeys: string[],
  targetKeys: string[],
  actorEffectiveGroups?: ActorEffectiveGroup[],
): BulkState {
  const state: BulkState = {
    deleteCalls: 0,
    targetGroupGets: 0,
    actorGroupGets: 0,
  };
  server.use(
    http.get("*/PermissionGroups", () =>
      HttpResponse.json(apiSuccess(catalog)),
    ),
    http.get(`*/UserPermission/${TARGET_ID}`, () => {
      state.targetGroupGets += 1;
      return HttpResponse.json(apiSuccess(targetKeys));
    }),
    http.get(`*/UserPermission/${ACTOR_ID}`, () => {
      state.actorGroupGets += 1;
      return HttpResponse.json(apiSuccess(actorKeys));
    }),
    http.get(`*/UserPermission/${ACTOR_ID}/groups/effective`, () =>
      HttpResponse.json(
        apiSuccess(
          actorEffectiveGroups ??
            actorKeys.map((key, index) => ({
              permissionGroupId: index + 1,
              key,
              name:
                catalog.find((group) => group.key === key)?.name ?? key,
              source: "Direct" as const,
            })),
        ),
      ),
    ),
    http.delete(`*/UserPermission/${TARGET_ID}/groups`, () => {
      state.deleteCalls += 1;
      return HttpResponse.json(apiSuccess(null));
    }),
  );
  return state;
}

async function renderDialog(
  user: ReturnType<typeof makeUser>,
  language?: "en" | "ar",
) {
  const view = await renderWithProviders(
    <ManagePermissionGroupsDialog
      open
      userId={TARGET_ID}
      userName="Target User"
      onClose={vi.fn()}
    />,
    { user, ...(language ? { language } : {}) },
  );
  await screen.findByText("Target User", {}, { timeout: 5000 });
  return view;
}

function bulkButton(name: string): HTMLElement {
  return screen.getByRole("button", { name });
}

function openConfirmDialog(title: string): HTMLElement {
  const heading = screen.getByText(title);
  const dialog = heading.closest("[role='dialog']");
  expect(dialog).not.toBeNull();
  return dialog as HTMLElement;
}

describe("ManagePermissionGroupsDialog bulk removal", () => {
  it(
    "removes all optional groups after confirmation, toasts success, and refreshes the query",
    async () => {
      const state = installHandlers(
        ["Operations", "Payroll"],
        ["Operations", "Payroll"],
      );
      server.use(
        http.get(`*/UserPermission/${TARGET_ID}`, () => {
          state.targetGroupGets += 1;
          return HttpResponse.json(
            apiSuccess(
              state.targetGroupGets === 1
                ? ["Operations", "Payroll"]
                : [],
            ),
          );
        }),
      );
      await renderDialog(
        makeUser({ permissions: [DELETE_PERMISSION] }),
      );

      await userEvent.click(bulkButton(BULK_LABEL_EN));
      const confirm = openConfirmDialog(BULK_TITLE_EN);
      await userEvent.click(
        within(confirm).getByRole("button", { name: BULK_LABEL_EN }),
      );

      expect(await screen.findByText(SUCCESS_TOAST_EN)).toBeInTheDocument();
      await waitFor(() => expect(state.deleteCalls).toBe(1));
      await waitFor(() =>
        expect(state.targetGroupGets).toBeGreaterThanOrEqual(2),
      );
      await waitFor(() =>
        expect(screen.queryByText("Operations")).not.toBeInTheDocument(),
      );
      expect(screen.queryByText("Payroll")).not.toBeInTheDocument();
      await waitFor(() =>
        expect(screen.queryByText(BULK_TITLE_EN)).not.toBeInTheDocument(),
      );
    },
    20000,
  );

  it("shows the localized 403 error without a false success and keeps the groups displayed", async () => {
    const state = installHandlers(["Operations"], ["Operations"]);
    let deleteCalls = 0;
    server.use(
      http.delete(`*/UserPermission/${TARGET_ID}/groups`, () => {
        deleteCalls += 1;
        return HttpResponse.json(
          { title: "Forbidden", status: 403 },
          { status: 403 },
        );
      }),
    );
    await renderDialog(
      makeUser({ permissions: [DELETE_PERMISSION] }),
    );

    await userEvent.click(bulkButton(BULK_LABEL_EN));
    const confirm = openConfirmDialog(BULK_TITLE_EN);
    await userEvent.click(
      within(confirm).getByRole("button", { name: BULK_LABEL_EN }),
    );

    expect(await screen.findByText(FORBIDDEN_EN)).toBeInTheDocument();
    expect(screen.queryByText(SUCCESS_TOAST_EN)).not.toBeInTheDocument();
    expect(screen.getByText("Operations")).toBeInTheDocument();
    await waitFor(() => expect(deleteCalls).toBe(1));
    expect(state.targetGroupGets).toBe(1);
  });

  it("shows the Arabic 403 error when the language is ar", async () => {
    installHandlers(["Operations"], ["Operations"]);
    let deleteCalls = 0;
    server.use(
      http.delete(`*/UserPermission/${TARGET_ID}/groups`, () => {
        deleteCalls += 1;
        return HttpResponse.json(
          { title: "Forbidden", status: 403 },
          { status: 403 },
        );
      }),
    );
    await renderDialog(
      makeUser({ permissions: [DELETE_PERMISSION] }),
      "ar",
    );

    await userEvent.click(bulkButton(BULK_LABEL_AR));
    const confirm = openConfirmDialog(BULK_TITLE_AR);
    await userEvent.click(
      within(confirm).getByRole("button", { name: BULK_LABEL_AR }),
    );

    expect(await screen.findByText(FORBIDDEN_AR)).toBeInTheDocument();
    expect(screen.queryByText(SUCCESS_TOAST_EN)).not.toBeInTheDocument();
    await waitFor(() => expect(deleteCalls).toBe(1));
  });

  it("hides the bulk action when the actor does not own every removable target group", async () => {
    const state = installHandlers(["Operations"], ["Operations", "Payroll"]);
    await renderDialog(
      makeUser({ permissions: [DELETE_PERMISSION] }),
    );

    expect(
      screen.queryByRole("button", { name: BULK_LABEL_EN }),
    ).not.toBeInTheDocument();
    expect(state.deleteCalls).toBe(0);
  });

  it("offers the bulk action when the actor owns the targets only through a role", async () => {
    const state = installHandlers([], ["Operations", "Payroll"], [
      { key: "Operations", source: "RoleDerived" },
      { key: "Payroll", source: "RoleDerived" },
    ]);
    await renderDialog(
      makeUser({ permissions: [DELETE_PERMISSION] }),
    );

    const button = bulkButton(BULK_LABEL_EN);
    expect(button).toBeInTheDocument();

    await userEvent.click(button);
    const confirm = openConfirmDialog(BULK_TITLE_EN);
    await userEvent.click(
      within(confirm).getByRole("button", { name: BULK_LABEL_EN }),
    );

    await waitFor(() => expect(state.deleteCalls).toBe(1));
  });

  it("shows a single-removal control when the actor owns the group only through a role", async () => {
    installHandlers([], ["Operations"], [
      { key: "Operations", source: "RoleDerived" },
    ]);
    await renderDialog(
      makeUser({ permissions: [DELETE_PERMISSION] }),
    );

    const label = await screen.findByText("Operations");
    const chip = label.closest(".MuiChip-root");
    expect(chip?.querySelector(".MuiChip-deleteIcon")).not.toBeNull();
    expect(
      screen.queryByRole("button", { name: BULK_LABEL_EN }),
    ).toBeInTheDocument();
  });

  it("hides the bulk action without UserPermissionGroup.Delete", async () => {
    installHandlers(["Operations"], ["Operations"]);
    await renderDialog(makeUser({ permissions: [VIEW_PERMISSION] }));

    expect(
      screen.queryByRole("button", { name: BULK_LABEL_EN }),
    ).not.toBeInTheDocument();
  });

  it("hides the bulk action when only required or protected groups remain", async () => {
    installHandlers(["Base", "SuperAdmin"], ["Base", "SuperAdmin"]);
    await renderDialog(
      makeUser({ permissions: [DELETE_PERMISSION] }),
    );

    expect(
      screen.queryByRole("button", { name: BULK_LABEL_EN }),
    ).not.toBeInTheDocument();
  });

  it("offers the bulk action to a role-based SuperAdmin without the actor scope query", async () => {
    const state = installHandlers([], ["Operations", "Payroll"]);
    await renderDialog(
      makeUser({
        roles: ["SuperAdmin"],
        permissions: [DELETE_PERMISSION],
      }),
    );

    expect(state.actorGroupGets).toBe(0);
    expect(bulkButton(BULK_LABEL_EN)).toBeInTheDocument();
  });

  it("surfaces the backend rejection when the API answers success:false with HTTP 200", async () => {
    installHandlers(["Operations"], ["Operations"]);
    server.use(
      http.delete(`*/UserPermission/${TARGET_ID}/groups`, () =>
        HttpResponse.json({
          success: false,
          message: "You are not allowed to remove these permission groups: Payroll.",
          data: null,
        }),
      ),
    );
    await renderDialog(
      makeUser({ permissions: [DELETE_PERMISSION] }),
    );

    await userEvent.click(bulkButton(BULK_LABEL_EN));
    const confirm = openConfirmDialog(BULK_TITLE_EN);
    await userEvent.click(
      within(confirm).getByRole("button", { name: BULK_LABEL_EN }),
    );

    expect(
      await screen.findByText(
        "You are not allowed to remove these permission groups: Payroll.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(SUCCESS_TOAST_EN)).not.toBeInTheDocument();
    expect(screen.getByText("Operations")).toBeInTheDocument();
  });

  it("closes the confirmation on cancel without sending the mutation", async () => {
    const state = installHandlers(["Operations"], ["Operations"]);
    await renderDialog(
      makeUser({ permissions: [DELETE_PERMISSION] }),
    );

    await userEvent.click(bulkButton(BULK_LABEL_EN));
    const confirm = openConfirmDialog(BULK_TITLE_EN);
    await userEvent.click(
      within(confirm).getByRole("button", { name: "Cancel" }),
    );

    await waitFor(() =>
      expect(screen.queryByText(BULK_TITLE_EN)).not.toBeInTheDocument(),
    );
    expect(state.deleteCalls).toBe(0);
    expect(screen.getByText("Operations")).toBeInTheDocument();
  });
});
