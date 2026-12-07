import { http, HttpResponse } from "msw";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { Route, Routes } from "react-router-dom";

import { permissions } from "../../authorization";
import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { AppLayout } from "../AppLayout";

// The AppLayout shell + MUI transitions are heavy in jsdom; the
// default 5s budget is not enough on a loaded machine.
vi.setConfig({ testTimeout: 20000, hookTimeout: 20000 });

beforeAll(() => {
  // jsdom does not implement scrollIntoView; CommandPalette calls it
  // while scrolling the active option into view on arrow keys.
  Element.prototype.scrollIntoView = vi.fn();
});

const VIEW = permissions.employeeEvaluation.view;
const UNREAD_COUNT = "*/Notifications/unread-count";

function mockUnreadCount(): void {
  server.use(
    http.get(UNREAD_COUNT, () => HttpResponse.json(apiSuccess(0))),
  );
}

function Shell() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route
          path="/dashboard"
          element={<div>dashboard page</div>}
        />
        <Route
          path="/employee-evaluations/overview"
          element={<div>overview page</div>}
        />
        <Route
          path="/employee-evaluations"
          element={<div>evaluations list</div>}
        />
      </Route>
    </Routes>
  );
}

async function renderShell(
  options: { route?: string; permissions?: string[] } = {},
) {
  mockUnreadCount();
  return renderWithProviders(<Shell />, {
    route: options.route ?? "/dashboard",
    permissions: options.permissions ?? [VIEW],
  });
}

async function openWithCtrlK(): Promise<HTMLInputElement> {
  await userEvent.keyboard("{Control>}k{/Control}");
  return (await screen.findByRole(
    "combobox",
    {},
    { timeout: 5000 },
  )) as HTMLInputElement;
}

describe("CommandPalette — S-10", () => {
  it("places keyboard focus in the input when opened with Ctrl+K so immediate typing works", async () => {
    await renderShell();
    const input = await openWithCtrlK();
    await waitFor(() => expect(input).toHaveFocus());

    await userEvent.keyboard("overview");
    expect(
      await screen.findByRole("option", {
        name: /Employee Evaluation Overview/,
      }),
    ).toBeInTheDocument();
  });

  it("opens with Ctrl+K, searches, and navigates when a command is selected", async () => {
    await renderShell();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const input = await openWithCtrlK();
    await userEvent.type(input, "overview");
    const option = await screen.findByRole("option", {
      name: /Employee Evaluation Overview/,
    });
    await userEvent.click(option);

    expect(
      await screen.findByText("overview page"),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    // Also opens from the TopBar search trigger (whose focus timer
    // does land focus in the input), and Escape closes it.
    await userEvent.click(
      screen.getByRole("button", { name: "Search" }),
    );
    const reopened = await screen.findByRole("combobox");
    await waitFor(() => expect(reopened).toHaveFocus());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("supports arrow-key navigation and Enter selection", async () => {
    await renderShell();
    const input = await openWithCtrlK();

    await userEvent.type(input, "evaluation");
    let options = await screen.findAllByRole("option");
    expect(options).toHaveLength(2);

    await userEvent.keyboard("{ArrowDown}");
    options = await screen.findAllByRole("option");
    expect(options[1]).toHaveAttribute("aria-selected", "true");
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      options[1].id,
    );

    await userEvent.keyboard("{ArrowUp}");
    options = await screen.findAllByRole("option");
    expect(options[0]).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard("{ArrowDown}");
    options = await screen.findAllByRole("option");
    expect(options[1]).toHaveAttribute("aria-selected", "true");

    await userEvent.keyboard("{Enter}");
    expect(
      await screen.findByText("evaluations list"),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("lists evaluation commands when the view permission is granted", async () => {
    await renderShell();
    const input = await openWithCtrlK();

    await userEvent.type(input, "evaluation");
    expect(
      await screen.findByRole("option", {
        name: /Employee Evaluation Overview/,
      }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("option", {
        name: /Employee Evaluations/,
      }),
    ).toBeInTheDocument();
  });

  it("hides evaluation commands without the permission and Enter cannot bypass it", async () => {
    await renderShell({ permissions: [] });

    const input = await openWithCtrlK();

    await screen.findByRole("option", { name: /Dashboard/ });
    expect(
      screen.queryByRole("option", {
        name: /Employee Evaluation/,
      }),
    ).not.toBeInTheDocument();

    await userEvent.type(input, "evaluation");
    expect(
      await screen.findByText("No results found"),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole("option")).toHaveLength(0);

    await userEvent.keyboard("{Enter}");
    expect(screen.getByText("dashboard page")).toBeInTheDocument();
    expect(
      screen.queryByText("overview page"),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("renders the command label in EN (ltr) and switches to AR (rtl)", async () => {
    await renderShell();

    const input = await openWithCtrlK();
    await userEvent.type(input, "overview");
    expect(
      await screen.findByRole("option", {
        name: /Employee Evaluation Overview/,
      }),
    ).toBeInTheDocument();
    expect(document.documentElement.dir).toBe("ltr");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    await userEvent.click(
      screen.getByRole("button", { name: "العربية" }),
    );

    await userEvent.keyboard("{Control>}k{/Control}");
    expect(
      await screen.findByRole(
        "option",
        { name: /نظرة عامة على تقييم الموظفين/ },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(document.documentElement.dir).toBe("rtl");
  });
});
