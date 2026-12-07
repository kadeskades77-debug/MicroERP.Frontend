import { http, HttpResponse } from "msw";
import { screen } from "@testing-library/react";
import { configure } from "@testing-library/dom";
import { describe, expect, it } from "vitest";

// TableRegion's sticky horizontal scrollbar needs IntersectionObserver /
// ResizeObserver in jsdom (same approach as LeaveListPage.test.tsx).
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
import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import type { MyBankAccountDto } from "../types/employeeBankAccount.types";
import { MyEmployeeBankAccountsSection } from "./MyEmployeeBankAccountsSection";

const MY_ENDPOINT = "*/my-employee/bank-accounts";
const ADMIN_ENDPOINT = "*/employees/*/bank-accounts";

function makeMyAccount(
  overrides: Partial<MyBankAccountDto> = {},
): MyBankAccountDto {
  return {
    id: 1,
    bankName: "Bank A",
    branchName: "Main",
    maskedAccountNumber: "******7890",
    maskedIban: "********************9012",
    isPrimary: true,
    isActive: true,
    ...overrides,
  };
}

describe("MyEmployeeBankAccountsSection", () => {
  it("renders nothing without BankAccount.My", async () => {
    let requested = false;
    server.use(
      http.get(MY_ENDPOINT, () => {
        requested = true;
        return HttpResponse.json(apiSuccess([]));
      }),
    );

    await renderWithProviders(
      <MyEmployeeBankAccountsSection />,
      { permissions: [] },
    );

    expect(
      screen.queryByRole("group", {
        name: "My Bank Accounts",
      }),
    ).not.toBeInTheDocument();
    expect(requested).toBe(false);
  });

  it("uses only the self-service endpoint and stays read-only", async () => {
    let myRequested = false;
    let adminRequested = false;

    server.use(
      http.get(MY_ENDPOINT, () => {
        myRequested = true;
        return HttpResponse.json(
          apiSuccess([makeMyAccount()]),
        );
      }),
      http.get(ADMIN_ENDPOINT, () => {
        adminRequested = true;
        return HttpResponse.json(apiSuccess([]));
      }),
    );

    await renderWithProviders(
      <MyEmployeeBankAccountsSection />,
      {
        permissions: [permissions.employeeBankAccount.my],
      },
    );

    expect(
      await screen.findByRole("group", {
        name: "My Bank Accounts",
      }),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("******7890"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("********************9012"),
    ).toBeInTheDocument();

    const table = screen.getByRole("table", {
      name: "My Bank Accounts",
    });
    expect(
      screen.queryByRole("button", {
        name: "Add Bank Account",
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Set as primary" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Activate" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Deactivate" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Edit" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Delete" }),
    ).not.toBeInTheDocument();
    expect(
      withinTableActions(table),
    ).toBe(false);

    expect(myRequested).toBe(true);
    expect(adminRequested).toBe(false);
  });
});

function withinTableActions(table: HTMLElement): boolean {
  return table.querySelectorAll("button").length > 0;
}
