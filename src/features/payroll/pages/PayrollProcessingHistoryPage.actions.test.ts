import { describe, expect, it } from "vitest";

import {
  PAYROLL_ACTIONS,
  getActionColor,
} from "../utils/payrollHistoryActions";

describe("payroll history action filter and colors", () => {
  it("offers the approved Regenerate Payroll action name in the filter", () => {
    expect(PAYROLL_ACTIONS).toContain("Regenerate Payroll");
    expect(PAYROLL_ACTIONS).toContain("Generate Payroll");
  });

  it("maps Regenerate Payroll explicitly before the substring rules", () => {
    expect(getActionColor("Regenerate Payroll")).toBe("info");
  });

  it("keeps the existing action color mapping unchanged", () => {
    expect(getActionColor("Generate Payroll")).toBe("info");
    expect(getActionColor("Approve Payroll")).toBe("success");
    expect(getActionColor("Approve Payroll Period")).toBe("success");
    expect(getActionColor("Pay Payroll")).toBe("warning");
    expect(getActionColor("Pay Payroll Period")).toBe("default");
    expect(getActionColor("Delete")).toBe("error");
    expect(getActionColor("Unknown Action")).toBe("default");
  });
});
