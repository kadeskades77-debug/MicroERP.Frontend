import { http, HttpResponse } from "msw";
import { screen, waitFor, within } from "@testing-library/react";
import { configure } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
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
import type { EmployeeBankAccountDto } from "../types/employeeBankAccount.types";
import { EmployeeBankAccountSection } from "./EmployeeBankAccountSection";

const EMPLOYEE_ID = 1;
const ENDPOINT = `*/employees/${EMPLOYEE_ID}/bank-accounts`;

function makeAccount(
  overrides: Partial<EmployeeBankAccountDto> = {},
): EmployeeBankAccountDto {
  return {
    id: 1,
    employeeId: EMPLOYEE_ID,
    bankName: "Bank A",
    branchName: "Main",
    // Management GET responses carry backend-masked identifiers.
    accountNumber: "******7890",
    iban: "********************9012",
    isPrimary: false,
    isActive: true,
    createdOn: "2026-01-01T00:00:00Z",
    modifiedOn: null,
    ...overrides,
  };
}

function rowFor(bankName: string): HTMLElement {
  const cell = screen.getByText(bankName);
  const row = cell.closest("tr");
  if (!row) throw new Error(`Row not found for ${bankName}`);
  return row;
}

describe("EmployeeBankAccountSection", () => {
  it("renders nothing and makes no request without the view permission", async () => {
    let requested = false;
    server.use(
      http.get(ENDPOINT, () => {
        requested = true;
        return HttpResponse.json(apiSuccess([]));
      }),
    );

    await renderWithProviders(
      <EmployeeBankAccountSection
        employeeId={EMPLOYEE_ID}
      />,
      { permissions: [] },
    );

    expect(
      screen.queryByRole("group", { name: "Bank Accounts" }),
    ).not.toBeInTheDocument();
    expect(requested).toBe(false);
  });

  it("renders masked account values and no mutation controls for view-only access", async () => {
    server.use(
      http.get(ENDPOINT, () =>
        HttpResponse.json(
          apiSuccess([
            makeAccount({
              accountNumber: "1234567890",
              iban: "JO1234567890123456789012",
            }),
            makeAccount({
              id: 2,
              bankName: "Bank B",
              accountNumber: "5555666677",
              iban: null,
              isPrimary: true,
              isActive: false,
            }),
          ]),
        ),
      ),
    );

    await renderWithProviders(
      <EmployeeBankAccountSection
        employeeId={EMPLOYEE_ID}
      />,
      { permissions: [permissions.employeeBankAccount.view] },
    );

    const table = await screen.findByRole("table", {
      name: "Bank Accounts",
    });

    const firstRow = within(table)
      .getByText("Bank A")
      .closest("tr");
    expect(firstRow).not.toBeNull();
    expect(
      within(firstRow as HTMLElement).getByText("******7890"),
    ).toBeInTheDocument();
    expect(
      within(firstRow as HTMLElement).getByText(/\*+9012/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("1234567890"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("JO1234567890123456789012"),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Add Bank Account",
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Set as primary" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Edit" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Delete" }),
    ).not.toBeInTheDocument();
  });

  it("creates an account with the exact Backend payload and refetches", async () => {
    const user = userEvent.setup();
    let created = false;
    let posted: Record<string, unknown> | null = null;

    server.use(
      http.get(ENDPOINT, () =>
        HttpResponse.json(
          apiSuccess(
            created
              ? [
                  makeAccount({
                    id: 3,
                    bankName: "Bank C",
                    branchName: null,
                    accountNumber: "9999888877",
                    iban: null,
                    isPrimary: true,
                  }),
                ]
              : [],
          ),
        ),
      ),
      http.post(ENDPOINT, async ({ request }) => {
        posted = (await request.json()) as Record<
          string,
          unknown
        >;
        created = true;
        return HttpResponse.json(
          apiSuccess(
            makeAccount({
              id: 3,
              bankName: "Bank C",
              branchName: null,
              accountNumber: "9999888877",
              iban: null,
              isPrimary: true,
            }),
          ),
        );
      }),
    );

    await renderWithProviders(
      <EmployeeBankAccountSection
        employeeId={EMPLOYEE_ID}
      />,
      {
        permissions: [
          permissions.employeeBankAccount.view,
          permissions.employeeBankAccount.create,
        ],
      },
    );

    await user.click(
      (
        await screen.findAllByRole("button", {
          name: "Add Bank Account",
        })
      )[0],
    );

    await user.type(
      screen.getByLabelText(/Bank Name/),
      "Bank C",
    );
    await user.type(
      screen.getByLabelText(/Account Number/),
      "9999888877",
    );
    await user.click(
      screen.getByRole("checkbox", {
        name: "Set as primary account",
      }),
    );
    await user.click(
      screen.getByRole("button", { name: "Save" }),
    );

    await waitFor(() => {
      expect(posted).toEqual({
        bankName: "Bank C",
        branchName: null,
        accountNumber: "9999888877",
        iban: null,
        isPrimary: true,
      });
    });

    expect(
      await screen.findByText("Bank account added successfully."),
    ).toBeInTheDocument();
    expect(await screen.findByText("Bank C")).toBeInTheDocument();
  });

  it("shows server primary state without optimistic local changes", async () => {
    const user = userEvent.setup();
    let primaryId = 2;
    let releasePut!: () => void;
    const putGate = new Promise<void>((resolve) => {
      releasePut = resolve;
    });

    server.use(
      http.get(ENDPOINT, () =>
        HttpResponse.json(
          apiSuccess([
            makeAccount({ id: 1, isPrimary: primaryId === 1 }),
            makeAccount({
              id: 2,
              bankName: "Bank B",
              isPrimary: primaryId === 2,
            }),
          ]),
        ),
      ),
      http.put(`${ENDPOINT}/1/primary`, async () => {
        await putGate;
        primaryId = 1;
        return HttpResponse.json(
          apiSuccess(
            makeAccount({ id: 1, isPrimary: true }),
          ),
        );
      }),
    );

    await renderWithProviders(
      <EmployeeBankAccountSection
        employeeId={EMPLOYEE_ID}
      />,
      {
        permissions: [
          permissions.employeeBankAccount.view,
          permissions.employeeBankAccount.update,
        ],
      },
    );

    await screen.findByText("Bank A");
    expect(
      within(rowFor("Bank B")).getByText("Primary"),
    ).toBeInTheDocument();
    expect(
      within(rowFor("Bank A")).queryByText("Primary"),
    ).not.toBeInTheDocument();

    await user.click(
      within(rowFor("Bank A")).getByRole("button", {
        name: "Set as primary",
      }),
    );

    // The server has not answered yet: no local primary swap is allowed.
    expect(
      within(rowFor("Bank B")).getByText("Primary"),
    ).toBeInTheDocument();
    expect(
      within(rowFor("Bank A")).queryByText("Primary"),
    ).not.toBeInTheDocument();

    releasePut();

    await waitFor(() => {
      expect(
        within(rowFor("Bank A")).getByText("Primary"),
      ).toBeInTheDocument();
    });
    expect(
      within(rowFor("Bank B")).queryByText("Primary"),
    ).not.toBeInTheDocument();
  });

  it("deactivates through the server and renders the refetched state", async () => {
    const user = userEvent.setup();
    let isActive = true;

    server.use(
      http.get(ENDPOINT, () =>
        HttpResponse.json(
          apiSuccess([
            makeAccount({ isPrimary: true, isActive }),
          ]),
        ),
      ),
      http.put(`${ENDPOINT}/1/deactivate`, () => {
        isActive = false;
        return HttpResponse.json(apiSuccess(null));
      }),
    );

    await renderWithProviders(
      <EmployeeBankAccountSection
        employeeId={EMPLOYEE_ID}
      />,
      {
        permissions: [
          permissions.employeeBankAccount.view,
          permissions.employeeBankAccount.update,
        ],
      },
    );

    await screen.findByText("Bank A");
    await user.click(
      within(rowFor("Bank A")).getByRole("button", {
        name: "Deactivate",
      }),
    );

    const dialog = await screen.findByRole("dialog", {
      name: "Deactivate Bank Account",
    });
    await user.click(
      within(dialog).getByRole("button", {
        name: "Deactivate",
      }),
    );

    await waitFor(() => {
      expect(
        within(rowFor("Bank A")).getByText("Inactive"),
      ).toBeInTheDocument();
    });
  });

  it("edits another field without resubmitting the masked IBAN", async () => {
    const user = userEvent.setup();
    let putBody: Record<string, unknown> | null = null;
    const original = makeAccount();

    server.use(
      http.get(ENDPOINT, () =>
        HttpResponse.json(apiSuccess([original])),
      ),
      http.put(`${ENDPOINT}/1`, async ({ request }) => {
        putBody = (await request.json()) as Record<
          string,
          unknown
        >;
        return HttpResponse.json(
          apiSuccess({
            ...original,
            accountNumber: "0000111122",
          }),
        );
      }),
    );

    await renderWithProviders(
      <EmployeeBankAccountSection
        employeeId={EMPLOYEE_ID}
      />,
      {
        permissions: [
          permissions.employeeBankAccount.view,
          permissions.employeeBankAccount.update,
        ],
      },
    );

    await screen.findByText("Bank A");
    await user.click(
      within(rowFor("Bank A")).getByRole("button", {
        name: "Edit",
      }),
    );

    const dialog = await screen.findByRole("dialog", {
      name: "Edit Bank Account",
    });

    expect(
      within(dialog).getByText("Current: ******7890"),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        /Leave blank to keep the current IBAN/,
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("1234567890"),
    ).not.toBeInTheDocument();

    const accountNumber = within(dialog).getByLabelText(
      /Account Number/,
    );
    expect(accountNumber).toHaveValue("");

    await user.type(accountNumber, "0000111122");
    await user.click(
      within(dialog).getByRole("button", { name: "Save" }),
    );

    await waitFor(() => {
      expect(putBody).toEqual({
        bankName: "Bank A",
        branchName: "Main",
        accountNumber: "0000111122",
        iban: null,
      });
    });
  });

  it("submits an explicit IBAN replacement", async () => {
    const user = userEvent.setup();
    let putBody: Record<string, unknown> | null = null;
    const original = makeAccount();

    server.use(
      http.get(ENDPOINT, () =>
        HttpResponse.json(apiSuccess([original])),
      ),
      http.put(`${ENDPOINT}/1`, async ({ request }) => {
        putBody = (await request.json()) as Record<
          string,
          unknown
        >;
        return HttpResponse.json(apiSuccess(original));
      }),
    );

    await renderWithProviders(
      <EmployeeBankAccountSection
        employeeId={EMPLOYEE_ID}
      />,
      {
        permissions: [
          permissions.employeeBankAccount.view,
          permissions.employeeBankAccount.update,
        ],
      },
    );

    await screen.findByText("Bank A");
    await user.click(
      within(rowFor("Bank A")).getByRole("button", {
        name: "Edit",
      }),
    );

    const dialog = await screen.findByRole("dialog", {
      name: "Edit Bank Account",
    });

    await user.type(
      within(dialog).getByLabelText(/Account Number/),
      "0000111122",
    );
    await user.type(
      within(dialog).getByRole("textbox", { name: "IBAN" }),
      "JO9999999999999999999999",
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Save" }),
    );

    await waitFor(() => {
      expect(putBody).toMatchObject({
        accountNumber: "0000111122",
        iban: "JO9999999999999999999999",
      });
    });
  });

  it("removes the IBAN when removal is requested", async () => {
    const user = userEvent.setup();
    let putBody: Record<string, unknown> | null = null;
    const original = makeAccount();

    server.use(
      http.get(ENDPOINT, () =>
        HttpResponse.json(apiSuccess([original])),
      ),
      http.put(`${ENDPOINT}/1`, async ({ request }) => {
        putBody = (await request.json()) as Record<
          string,
          unknown
        >;
        return HttpResponse.json(apiSuccess(original));
      }),
    );

    await renderWithProviders(
      <EmployeeBankAccountSection
        employeeId={EMPLOYEE_ID}
      />,
      {
        permissions: [
          permissions.employeeBankAccount.view,
          permissions.employeeBankAccount.update,
        ],
      },
    );

    await screen.findByText("Bank A");
    await user.click(
      within(rowFor("Bank A")).getByRole("button", {
        name: "Edit",
      }),
    );

    const dialog = await screen.findByRole("dialog", {
      name: "Edit Bank Account",
    });

    await user.type(
      within(dialog).getByLabelText(/Account Number/),
      "0000111122",
    );
    await user.click(
      within(dialog).getByRole("checkbox", {
        name: "Remove IBAN",
      }),
    );
    await user.click(
      within(dialog).getByRole("button", { name: "Save" }),
    );

    await waitFor(() => {
      expect(putBody).toMatchObject({
        accountNumber: "0000111122",
        iban: null,
      });
    });
  });

  it("renders Arabic copy in RTL and keeps masked identifiers LTR", async () => {
    server.use(
      http.get(ENDPOINT, () =>
        HttpResponse.json(apiSuccess([makeAccount()])),
      ),
    );

    await renderWithProviders(
      <EmployeeBankAccountSection
        employeeId={EMPLOYEE_ID}
      />,
      {
        permissions: [permissions.employeeBankAccount.view],
        language: "ar",
      },
    );

    expect(
      await screen.findByRole("group", {
        name: "الحسابات البنكية",
      }),
    ).toBeInTheDocument();
    expect(document.documentElement.dir).toBe("rtl");

    const masked = await screen.findByText("******7890");
    expect(masked).toHaveAttribute("dir", "ltr");
  });
});
