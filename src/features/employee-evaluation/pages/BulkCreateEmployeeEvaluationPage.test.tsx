import { http, HttpResponse } from "msw";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { permissions } from "../../../app/authorization";
import { apiSuccess, makePeriod } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { EvaluationPeriodStatus } from "../../evaluation-period/types/evaluationPeriod.types";
import { BulkCreateEmployeeEvaluationPage } from "./BulkCreateEmployeeEvaluationPage";

const PERIODS = "*/employee-evaluations/periods";
const TEMPLATES = "*/employee-evaluations/templates";
const TEMPLATE_DETAIL = "*/employee-evaluations/templates/:id";
const EMPLOYEES = "*/Employee";
const BULK = "*/employee-evaluations/bulk";

const periodsPayload = [
  makePeriod({
    id: 1,
    name: "January 2026",
    status: EvaluationPeriodStatus.Open,
    isActive: true,
  }),
];

const templatesPayload = [
  {
    id: 2,
    name: "Standard Evaluation",
    description: null,
    isActive: true,
    criteria: [],
  },
  {
    id: 9,
    name: "Retired Template",
    description: null,
    isActive: false,
    criteria: [],
  },
];

const templateDetailPayload = {
  id: 2,
  name: "Standard Evaluation",
  description: null,
  isActive: true,
  criteria: [
    {
      id: 10,
      templateId: 2,
      name: "Quality",
      description: null,
      maxScore: 100,
      weight: 1,
      sortOrder: 0,
      source: 0,
    },
    {
      id: 11,
      templateId: 2,
      name: "Attendance",
      description: null,
      maxScore: 50,
      weight: 1,
      sortOrder: 1,
      source: 1,
    },
  ],
};

const employeesPayload = [
  {
    id: 5,
    fullName: "Alice Ahmed",
    userName: "alice",
    email: null,
    phone: "",
    salary: 0,
    positionId: null,
    positionCode: null,
    positionName: null,
    departmentCode: "ENG",
    departmentName: "Engineering",
    status: "Active",
  },
  {
    id: 6,
    fullName: "Bob Sami",
    userName: "bob",
    email: null,
    phone: "",
    salary: 0,
    positionId: null,
    positionCode: null,
    positionName: null,
    departmentCode: "SALES",
    departmentName: "Sales",
    status: "Active",
  },
];

function makeBulkResult() {
  return {
    periodId: 1,
    periodName: "January 2026",
    templateId: 2,
    templateName: "Standard Evaluation",
    totalRequested: 1,
    createdCount: 1,
    skippedCount: 0,
    created: [
      {
        employeeId: 5,
        employeeName: "Alice Ahmed",
        evaluationId: 101,
        reason: "",
      },
    ],
    skipped: [],
  };
}

let bulkRequest: unknown = null;

beforeEach(() => {
  bulkRequest = null;
});

function mockApi(): void {
  server.use(
    http.get(PERIODS, () => HttpResponse.json(apiSuccess(periodsPayload))),
    http.get(TEMPLATES, () => HttpResponse.json(apiSuccess(templatesPayload))),
    http.get(TEMPLATE_DETAIL, () =>
      HttpResponse.json(apiSuccess(templateDetailPayload)),
    ),
    http.get(EMPLOYEES, () => HttpResponse.json(apiSuccess(employeesPayload))),
  );
}

function mockBulk(response: object): void {
  server.use(
    http.post(BULK, async ({ request }) => {
      bulkRequest = await request.json();
      return HttpResponse.json(response);
    }),
  );
}

async function renderPage(
  options: { permissions?: string[] } = {},
) {
  mockApi();
  return renderWithProviders(<BulkCreateEmployeeEvaluationPage />, {
    permissions: options.permissions ?? [
      permissions.employeeEvaluation.create,
      permissions.employee.view,
    ],
  });
}

/**
 * The page renders two MUI Selects (period first, template second).
 * Address them by DOM order and wait until the mocked data enables them.
 */
async function chooseSelect(index: number, optionName: string) {
  const selects = await screen.findAllByRole("combobox");
  await waitFor(() => expect(selects[index]).not.toBeDisabled());
  await userEvent.click(selects[index]);
  await userEvent.click(
    await screen.findByRole("option", { name: optionName }),
  );
}

/** Renders, picks period + template, selects Alice, waits for her score card. */
async function renderReadyPage() {
  const utils = await renderPage();
  await chooseSelect(0, "January 2026");
  await chooseSelect(1, "Standard Evaluation");
  await userEvent.click(await screen.findByText("Alice Ahmed"));
  await screen.findByLabelText("Quality", {}, { timeout: 5000 });
  return utils;
}

function getCardHeader(employeeName: string): HTMLElement {
  const header = screen
    .getAllByRole("button", { name: new RegExp(employeeName) })
    .find((el) => el.hasAttribute("aria-expanded"));
  if (!header) {
    throw new Error(`score card header not found for ${employeeName}`);
  }
  return header;
}

async function submit() {
  await userEvent.click(
    screen.getByRole("button", { name: "Bulk Create Evaluations" }),
  );
}

describe("BulkCreateEmployeeEvaluationPage — states", () => {
  it("shows the no-employees empty state before any selection", async () => {
    await renderPage();

    expect(
      await screen.findByRole(
        "heading",
        { name: "No employees selected" },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Quality")).not.toBeInTheDocument();
  });

  it("asks for a template after an employee is selected", async () => {
    await renderPage();

    await userEvent.click(await screen.findByText("Alice Ahmed"));

    expect(
      await screen.findByRole(
        "heading",
        { name: "Select a template first" },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });

  it("renders the access-denied state without the create permission", async () => {
    await renderPage({ permissions: [] });

    expect(
      await screen.findByText(
        "You do not have permission to access this page.",
        {},
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Bulk Create Evaluations" }),
    ).not.toBeInTheDocument();
  });

  it("filters the employee list by name and by department", async () => {
    await renderPage();

    await screen.findByText("Bob Sami", {}, { timeout: 5000 });

    fireEvent.change(screen.getByPlaceholderText("Search"), {
      target: { value: "bob" },
    });
    expect(screen.queryByText("Alice Ahmed")).not.toBeInTheDocument();
    expect(screen.getByText("Bob Sami")).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText("Search"), {
      target: { value: "engineering" },
    });
    expect(screen.getByText("Alice Ahmed")).toBeInTheDocument();
    expect(screen.queryByText("Bob Sami")).not.toBeInTheDocument();
  });
});

describe("BulkCreateEmployeeEvaluationPage — score cards", () => {
  it("shows Manual criteria only and collapses/expands the card header", async () => {
    await renderPage();

    await chooseSelect(0, "January 2026");
    await chooseSelect(1, "Standard Evaluation");
    await userEvent.click(await screen.findByText("Alice Ahmed"));
    await screen.findByLabelText("Quality", {}, { timeout: 5000 });

    // AttendancePerformance criteria (source 1) must never render.
    expect(screen.queryByLabelText("Attendance")).not.toBeInTheDocument();

    const header = getCardHeader("Alice Ahmed");
    expect(header).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(header);
    expect(getCardHeader("Alice Ahmed")).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    await userEvent.click(getCardHeader("Alice Ahmed"));
    expect(getCardHeader("Alice Ahmed")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  }, 15000);

  it("clears the selection and the score cards", async () => {
    await renderPage();

    await chooseSelect(0, "January 2026");
    await chooseSelect(1, "Standard Evaluation");
    await userEvent.click(await screen.findByText("Alice Ahmed"));
    await screen.findByLabelText("Quality", {}, { timeout: 5000 });

    await userEvent.click(screen.getByRole("button", { name: "Clear" }));

    expect(
      await screen.findByRole(
        "heading",
        { name: "No employees selected" },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Quality")).not.toBeInTheDocument();
  }, 15000);

  it("re-expands a collapsed card when submit fails validation", async () => {
    await renderReadyPage();

    await userEvent.click(getCardHeader("Alice Ahmed"));
    expect(getCardHeader("Alice Ahmed")).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    await submit();

    expect(
      await screen.findByText("Score is required.", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(getCardHeader("Alice Ahmed")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(bulkRequest).toBeNull();
  }, 15000);
});

describe("BulkCreateEmployeeEvaluationPage — validation", () => {
  it("blocks submit and requires a score when one is left blank", async () => {
    await renderReadyPage();

    await submit();

    expect(
      await screen.findByText("Score is required.", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(bulkRequest).toBeNull();
  }, 15000);

  it("rejects a score above the criterion maximum", async () => {
    await renderReadyPage();

    fireEvent.change(screen.getByLabelText("Quality"), {
      target: { value: "150" },
    });
    await submit();

    expect(
      await screen.findByText("Score cannot exceed 100.", {}, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(bulkRequest).toBeNull();
  }, 15000);

  it("rejects a negative score", async () => {
    await renderReadyPage();

    fireEvent.change(screen.getByLabelText("Quality"), {
      target: { value: "-5" },
    });
    await submit();

    expect(
      await screen.findByText(
        "Score cannot be negative.",
        {},
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(bulkRequest).toBeNull();
  }, 15000);
});

describe("BulkCreateEmployeeEvaluationPage — submission", () => {
  it("posts per-employee Manual criterion scores without notes or AttendancePerformance criteria", async () => {
    mockBulk(apiSuccess(makeBulkResult()));
    await renderReadyPage();

    fireEvent.change(screen.getByLabelText("Quality"), {
      target: { value: "80" },
    });
    await submit();

    expect(
      await screen.findByRole("alert", {}, { timeout: 5000 }),
    ).toHaveTextContent("Bulk evaluation creation completed.");
    expect(bulkRequest).toEqual({
      periodId: 1,
      templateId: 2,
      employees: [
        {
          employeeId: 5,
          items: [{ criterionId: 10, score: 80 }],
        },
      ],
    });
    expect(
      (bulkRequest as { employees: { items: object[] }[] }).employees[0].items[0],
    ).not.toHaveProperty("notes");
  }, 15000);

  it("accepts an explicit zero score and posts score 0", async () => {
    mockBulk(apiSuccess(makeBulkResult()));
    await renderReadyPage();

    fireEvent.change(screen.getByLabelText("Quality"), {
      target: { value: "0" },
    });
    await submit();

    expect(
      await screen.findByRole("alert", {}, { timeout: 5000 }),
    ).toHaveTextContent("Bulk evaluation creation completed.");
    expect(bulkRequest).toEqual({
      periodId: 1,
      templateId: 2,
      employees: [
        {
          employeeId: 5,
          items: [{ criterionId: 10, score: 0 }],
        },
      ],
    });
  }, 15000);

  it("surfaces the backend whole-request message in the error snackbar", async () => {
    mockBulk({
      success: false,
      message: "Employee 'Alice Ahmed': Duplicate evaluation.",
      data: null,
    });
    await renderReadyPage();

    fireEvent.change(screen.getByLabelText("Quality"), {
      target: { value: "80" },
    });
    await submit();

    expect(
      await screen.findByRole("alert", {}, { timeout: 5000 }),
    ).toHaveTextContent("Employee 'Alice Ahmed': Duplicate evaluation.");
    expect(
      screen.queryByText("Failed to create evaluations in bulk."),
    ).not.toBeInTheDocument();
  }, 15000);
});
