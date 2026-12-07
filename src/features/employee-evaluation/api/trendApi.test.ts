import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "../../../test/server";
import { EvaluationReportPeriod, FinalRate } from "../types/employeeEvaluation.types";
import type { TrendPointDto } from "../types/overviewTrend.types";
import { getOverviewTrend } from "./trendApi";

const TREND = "*/employee-evaluations/reports/trend";

const evaluatedPoint: TrendPointDto = {
  year: 2026,
  month: 3,
  periodLabel: "March 2026",
  templateId: 1,
  templateName: "Standard",
  templateIsDeleted: false,
  averageScore: 72.5,
  evaluatedCount: 4,
  finalRate: FinalRate.Good,
};

const zeroDataPoint: TrendPointDto = {
  year: 2026,
  month: 4,
  periodLabel: "April 2026",
  templateId: 1,
  templateName: "Standard",
  templateIsDeleted: false,
  averageScore: null,
  evaluatedCount: 0,
  finalRate: null,
};

const filter = {
  year: 2026,
  period: EvaluationReportPeriod.Monthly,
};

describe("getOverviewTrend (Trend API mapping)", () => {
  it("serializes the filter as query params and omits absent narrowing selectors", async () => {
    let captured: URLSearchParams | null = null;
    server.use(
      http.get(TREND, ({ request }) => {
        captured = new URL(request.url).searchParams;
        return HttpResponse.json({
          success: true,
          message: "",
          data: [],
        });
      }),
    );

    const result = await getOverviewTrend({
      ...filter,
      departmentId: 7,
    });

    expect(result.success).toBe(true);
    expect(captured).not.toBeNull();
    expect(captured!.get("year")).toBe("2026");
    expect(captured!.get("period")).toBe("1");
    expect(captured!.get("departmentId")).toBe("7");
    expect(captured!.get("month")).toBeNull();
    expect(captured!.get("quarter")).toBeNull();
    expect(captured!.get("halfYear")).toBeNull();
    expect(captured!.get("templateId")).toBeNull();
  });

  it("normalizes a string finalRate and preserves null P5 metrics untouched", async () => {
    server.use(
      http.get(TREND, () =>
        HttpResponse.json({
          success: true,
          message: "",
          data: [
            { ...evaluatedPoint, finalRate: "Good" },
            zeroDataPoint,
          ],
        }),
      ),
    );

    const result = await getOverviewTrend(filter);

    expect(result.success).toBe(true);
    expect(result.data).toHaveLength(2);

    const evaluated = result.data![0];
    expect(evaluated.averageScore).toBe(72.5);
    expect(evaluated.evaluatedCount).toBe(4);
    expect(evaluated.finalRate).toBe(FinalRate.Good);

    const zeroCell = result.data![1];
    expect(zeroCell.averageScore).toBeNull();
    expect(zeroCell.evaluatedCount).toBe(0);
    expect(zeroCell.finalRate).toBeNull();
    expect(zeroCell.periodLabel).toBe("April 2026");
    expect(zeroCell.templateIsDeleted).toBe(false);
  });

  it("preserves the deleted-template label and flag from the wire payload", async () => {
    server.use(
      http.get(TREND, () =>
        HttpResponse.json({
          success: true,
          message: "",
          data: [
            {
              ...evaluatedPoint,
              templateName: "Standard (Deleted)",
              templateIsDeleted: true,
            },
          ],
        }),
      ),
    );

    const result = await getOverviewTrend(filter);

    expect(result.data![0].templateName).toBe("Standard (Deleted)");
    expect(result.data![0].templateIsDeleted).toBe(true);
  });

  it("throws the pinned message when the backend reports a business failure (HTTP 200)", async () => {
    server.use(
      http.get(TREND, () =>
        HttpResponse.json({
          success: false,
          message:
            "The requested scope includes an evaluation period that is not closed. Only closed evaluation periods are available for reports.",
          data: null,
        }),
      ),
    );

    await expect(getOverviewTrend(filter)).rejects.toThrow(
      "The requested scope includes an evaluation period that is not closed.",
    );
  });
});
