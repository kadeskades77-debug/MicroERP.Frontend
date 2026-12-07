import { screen, within } from "@testing-library/react";
import { configure } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

// TableRegion's sticky horizontal scrollbar needs IntersectionObserver /
// ResizeObserver; give async finds headroom on slow runs (same approach
// as LeaveListPage.test.tsx).
configure({ asyncUtilTimeout: 5000 });

class IntersectionObserverMock {
  root = null;
  rootMargin = "";
  thresholds: number[] = [];
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}
globalThis.IntersectionObserver =
  IntersectionObserverMock as unknown as typeof IntersectionObserver;

class ResizeObserverMock {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver =
  ResizeObserverMock as unknown as typeof ResizeObserver;

import { permissions } from "../../../app/authorization";
import { apiSuccess, makeUser } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import type { CurrentUser } from "../../auth/types/auth.types";
import type { SuperAdminPromotionUserDto } from "../types/promotion.types";
import { SuperAdminPromotionPage } from "./SuperAdminPromotionPage";

// The page reads the actor's id from the access token to apply the
// frontend N1 guard (self-promotion block). The backend remains the
// authoritative N1 enforcer (Result.Failure -> HTTP 400).
vi.mock("../../auth/utils/tokenClaims", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("../../auth/utils/tokenClaims")
  >()),
  getAuthenticatedUserId: () => "actor-1",
}));

const ACTOR_ID = "actor-1";
const TARGET_ID = "user-2";
const TARGET_NAME = "Target Two";
const N1_MESSAGE = "You cannot promote yourself to the SuperAdmin role.";
const SUCCESS_MESSAGE = "User promoted to SuperAdmin.";
const ACTION_ERROR = "The operation could not be completed.";

function makePromotionUser(
  overrides: Partial<SuperAdminPromotionUserDto> = {},
): SuperAdminPromotionUserDto {
  return {
    id: TARGET_ID,
    fullName: TARGET_NAME,
    email: "target@example.com",
    isActive: true,
    isSuperAdmin: false,
    isPromoter: false,
    isPromotionManager: false,
    ...overrides,
  };
}

function installUsersHandler(users: SuperAdminPromotionUserDto[]) {
  const state = { count: 0 };
  server.use(
    http.get("*/admin/superadmin/users", () => {
      state.count += 1;
      return HttpResponse.json(apiSuccess(users));
    }),
  );
  return state;
}

async function renderPage(user: CurrentUser) {
  return renderWithProviders(<SuperAdminPromotionPage />, { user });
}

async function rowFor(name: string): Promise<HTMLElement> {
  const node = await screen.findByText(name);
  const row = node.closest("tr");
  expect(row).not.toBeNull();
  return row as HTMLElement;
}

async function openPromoteDialog(rowName: string): Promise<HTMLElement> {
  const user = userEvent.setup();
  await user.click(
    within(await rowFor(rowName)).getByRole("button", { name: "Promote" }),
  );
  return screen.findByRole("dialog", {
    name: "Promote to SuperAdmin?",
  });
}

async function confirmPromote(dialog: HTMLElement): Promise<void> {
  const user = userEvent.setup();
  await user.click(within(dialog).getByRole("button", { name: "Promote" }));
}

describe("SuperAdminPromotionPage workflow safety", () => {
  it("blocks promoting your own account (N1) with a disabled button and reason tooltip", async () => {
    installUsersHandler([
      makePromotionUser({ id: ACTOR_ID, fullName: "Actor One" }),
      makePromotionUser(),
    ]);

    await renderPage(
      makeUser({ permissions: [permissions.superAdmin.promote] }),
    );

    const actorPromote = within(await rowFor("Actor One")).getByRole(
      "button",
      { name: "Promote" },
    );
    expect(actorPromote).toBeDisabled();

    // UI-level guard only; the backend enforces N1 authoritatively.
    const user = userEvent.setup();
    await user.hover(actorPromote.parentElement ?? actorPromote);
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "You cannot promote yourself.",
    );

    expect(
      within(await rowFor(TARGET_NAME)).getByRole("button", {
        name: "Promote",
      }),
    ).toBeEnabled();
  });

  it("shows the success snackbar and refreshes the list after a successful promote", async () => {
    let call = 0;
    server.use(
      http.get("*/admin/superadmin/users", () => {
        call += 1;
        // Second fetch (post-invalidation) returns an empty page so the
        // refresh is observable through the UI.
        return HttpResponse.json(
          apiSuccess(call === 1 ? [makePromotionUser()] : []),
        );
      }),
      http.post(`*/admin/superadmin/users/${TARGET_ID}/promote`, () =>
        HttpResponse.json(apiSuccess(null)),
      ),
    );

    await renderPage(
      makeUser({ permissions: [permissions.superAdmin.promote] }),
    );

    const dialog = await openPromoteDialog(TARGET_NAME);
    await confirmPromote(dialog);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      SUCCESS_MESSAGE,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(await screen.findByText("No users found")).toBeInTheDocument();
  });

  it("shows an error (never success) when the API rejects with HTTP 400", async () => {
    installUsersHandler([makePromotionUser()]);
    server.use(
      http.post(`*/admin/superadmin/users/${TARGET_ID}/promote`, () =>
        HttpResponse.json(
          { success: false, message: N1_MESSAGE, data: null },
          { status: 400 },
        ),
      ),
    );

    await renderPage(
      makeUser({ permissions: [permissions.superAdmin.promote] }),
    );

    const dialog = await openPromoteDialog(TARGET_NAME);
    await confirmPromote(dialog);

    expect(await screen.findByRole("alert")).toHaveTextContent(ACTION_ERROR);
    expect(screen.queryByText(SUCCESS_MESSAGE)).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows the backend failure message (never success) for a success:false body", async () => {
    installUsersHandler([makePromotionUser()]);
    server.use(
      http.post(`*/admin/superadmin/users/${TARGET_ID}/promote`, () =>
        HttpResponse.json({
          success: false,
          message: N1_MESSAGE,
          data: null,
        }),
      ),
    );

    await renderPage(
      makeUser({ permissions: [permissions.superAdmin.promote] }),
    );

    const dialog = await openPromoteDialog(TARGET_NAME);
    await confirmPromote(dialog);

    expect(await screen.findByRole("alert")).toHaveTextContent(N1_MESSAGE);
    expect(screen.queryByText(SUCCESS_MESSAGE)).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("keeps the loading state distinct while the user list is pending", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    server.use(
      http.get("*/admin/superadmin/users", async () => {
        await gate;
        return HttpResponse.json(apiSuccess([makePromotionUser()]));
      }),
    );

    await renderPage(
      makeUser({ permissions: [permissions.superAdmin.promote] }),
    );

    expect(await screen.findByRole("status")).toBeInTheDocument();
    expect(screen.queryByText("No users found")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    release();

    expect(await screen.findByText(TARGET_NAME)).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("keeps the empty state distinct when the user list is empty", async () => {
    installUsersHandler([]);

    await renderPage(
      makeUser({ permissions: [permissions.superAdmin.promote] }),
    );

    expect(await screen.findByText("No users found")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("keeps the error state distinct when the user list fails to load", async () => {
    server.use(
      http.get("*/admin/superadmin/users", () =>
        HttpResponse.json(
          { success: false, message: "boom", data: null },
          { status: 500 },
        ),
      ),
    );

    await renderPage(
      makeUser({ permissions: [permissions.superAdmin.promote] }),
    );

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText("No users found")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("gives a role-only SuperAdmin no action buttons and shows the capability warning", async () => {
    installUsersHandler([makePromotionUser()]);

    await renderPage(
      makeUser({
        roles: ["SuperAdmin"],
        permissions: [permissions.employee.view],
      }),
    );

    expect(await screen.findByText(TARGET_NAME)).toBeInTheDocument();
    expect(
      screen.getByText(/acting requires a capability grant/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Promote" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Grant promoter" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Grant manager" }),
    ).not.toBeInTheDocument();
  });

  it("gives a promote-only actor the promote action but no promoter-management actions", async () => {
    installUsersHandler([makePromotionUser()]);

    await renderPage(
      makeUser({ permissions: [permissions.superAdmin.promote] }),
    );

    expect(
      await screen.findByRole("button", { name: "Promote" }),
    ).toBeEnabled();
    expect(
      screen.queryByRole("button", { name: "Grant promoter" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Grant manager" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/acting requires a capability grant/),
    ).not.toBeInTheDocument();
  });

  it("gives a manage-promoters-only actor management actions but no promote action", async () => {
    installUsersHandler([makePromotionUser()]);

    await renderPage(
      makeUser({ permissions: [permissions.superAdmin.managePromoters] }),
    );

    expect(
      await screen.findByRole("button", { name: "Grant promoter" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Grant manager" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Promote" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/acting requires a capability grant/),
    ).not.toBeInTheDocument();
  });
});
