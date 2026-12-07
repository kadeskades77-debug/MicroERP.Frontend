import { http, HttpResponse } from "msw";
import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { permissions } from "../../../app/authorization";
import { apiSuccess } from "../../../test/fixtures";
import { renderWithProviders } from "../../../test/render";
import { server } from "../../../test/server";
import { SPECIAL_LEAVE_TYPE_KEYS } from "../constants/leaveConstants";
import { CreateSpecialLeavePage } from "./CreateSpecialLeavePage";

const POLICY_DISABLED_MESSAGE =
  "Special leave requests are not allowed by the leave policy for this type.";
const GENERIC_CREATE_ERROR = "Failed to create the special leave request.";

const EMPLOYEE_LOOKUP = [{ value: "1", text: "Jane Doe" }];

function renderPage() {
  return renderWithProviders(<CreateSpecialLeavePage />, {
    permissions: [
      permissions.employeeLeave.specialLeaveCreate,
      permissions.employee.view,
    ],
  });
}

/**
 * The page renders two MUI Selects (employee first, leave type second).
 * MUI Select exposes role="combobox" but no accessible name here, so the
 * selectors are addressed by their position in DOM order.
 */
async function chooseOption(selectIndex: number, optionName: string) {
  const selects = await screen.findAllByRole("combobox");
  await userEvent.click(selects[selectIndex]);
  await userEvent.click(
    await screen.findByRole("option", { name: optionName }),
  );
}

async function submitForm() {
  await userEvent.click(
    await screen.findByRole("button", { name: "Save" }),
  );
}

describe("SPECIAL_LEAVE_TYPE_KEYS", () => {
  it("maps all five special leave types without dropping the existing ones", () => {
    expect(SPECIAL_LEAVE_TYPE_KEYS).toEqual({
      5: "leave.typeMaternity",
      6: "leave.typePaternity",
      7: "leave.typeBereavement1st",
      8: "leave.typeBereavement2nd",
      9: "leave.typeMarriage",
    });
  });
});

describe("CreateSpecialLeavePage — available types", () => {
  it("offers Maternity and Paternity alongside the existing types", async () => {
    server.use(
      http.get("*/Employee/lookup", () =>
        HttpResponse.json(apiSuccess(EMPLOYEE_LOOKUP)),
      ),
    );

    await renderPage();

    const selects = await screen.findAllByRole("combobox");
    await userEvent.click(selects[1]);

    const options = await screen.findAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual([
      "Maternity",
      "Paternity",
      "Bereavement (First Degree)",
      "Bereavement (Second Degree)",
      "Marriage",
    ]);
  }, 15000);
});

describe("CreateSpecialLeavePage — create error message", () => {
  it("shows the backend message when the API returns one", async () => {
    server.use(
      http.get("*/Employee/lookup", () =>
        HttpResponse.json(apiSuccess(EMPLOYEE_LOOKUP)),
      ),
      http.post("*/special-leaves", () =>
        HttpResponse.json(
          { success: false, message: POLICY_DISABLED_MESSAGE, data: null },
          { status: 400 },
        ),
      ),
    );

    await renderPage();

    await chooseOption(0, "Jane Doe");
    await chooseOption(1, "Bereavement (First Degree)");

    fireEvent.change(await screen.findByLabelText("Start Date"), {
      target: { value: "2030-01-01" },
    });

    await submitForm();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      POLICY_DISABLED_MESSAGE,
    );
    expect(screen.queryByText(GENERIC_CREATE_ERROR)).not.toBeInTheDocument();
  }, 15000);

  it("falls back to the generic message when the API returns no message", async () => {
    server.use(
      http.get("*/Employee/lookup", () =>
        HttpResponse.json(apiSuccess(EMPLOYEE_LOOKUP)),
      ),
      http.post("*/special-leaves", () =>
        HttpResponse.json({ success: false }, { status: 400 }),
      ),
    );

    await renderPage();

    await chooseOption(0, "Jane Doe");
    await chooseOption(1, "Bereavement (First Degree)");

    fireEvent.change(await screen.findByLabelText("Start Date"), {
      target: { value: "2030-01-01" },
    });

    await submitForm();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      GENERIC_CREATE_ERROR,
    );
  }, 15000);
});
