import { describe, expect, it } from "vitest";

import {
  bulkCreateEmployeeEvaluationSchema,
  type BulkCreateManualCriterionInput,
} from "./employeeEvaluationSchemas";

const t = (key: string, params?: Record<string, string>) =>
  params ? `${key}|${JSON.stringify(params)}` : key;

const criteria: BulkCreateManualCriterionInput[] = [
  { id: 10, name: "Quality", maxScore: 100 },
  { id: 11, name: "Punctuality", maxScore: 50 },
];

function parse(
  scores: Record<string, Record<string, string>>,
  selectedEmployeeIds: number[] = [5],
) {
  return bulkCreateEmployeeEvaluationSchema(
    t,
    criteria,
    selectedEmployeeIds,
  ).safeParse({
    periodId: 1,
    templateId: 2,
    scores,
  });
}

describe("bulkCreateEmployeeEvaluationSchema", () => {
  it("accepts complete valid scores including zero", () => {
    const result = parse({ "5": { "10": "80", "11": "0" } });
    expect(result.success).toBe(true);
  });

  it("rejects when no employees are selected", () => {
    const result = bulkCreateEmployeeEvaluationSchema(
      t,
      criteria,
      [],
    ).safeParse({ periodId: 1, templateId: 2, scores: {} });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "evaluation.atLeastOneEmployee",
      );
    }
  });

  it("requires a score for every selected employee × manual criterion", () => {
    const result = parse({ "5": { "10": "80" } });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["scores", "5", "11"],
            message: "evaluation.scoreRequired",
          }),
        ]),
      );
    }
  });

  it("treats a blank score the same as a missing one", () => {
    const result = parse({ "5": { "10": "", "11": "10" } });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["scores", "5", "10"],
            message: "evaluation.scoreRequired",
          }),
        ]),
      );
    }
  });

  it("rejects negative scores", () => {
    const result = parse({ "5": { "10": "-5", "11": "10" } });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["scores", "5", "10"],
            message: "evaluation.scoreCannotBeNegative",
          }),
        ]),
      );
    }
  });

  it("rejects scores above the criterion maximum and reports the max", () => {
    const result = parse({ "5": { "10": "150", "11": "10" } });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["scores", "5", "10"],
            message: 'evaluation.maxScoreExceededWithMax|{"max":"100"}',
          }),
        ]),
      );
    }
  });

  it("validates each criterion against its own maximum", () => {
    const result = parse({ "5": { "10": "80", "11": "51" } });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            path: ["scores", "5", "11"],
            message: 'evaluation.maxScoreExceededWithMax|{"max":"50"}',
          }),
        ]),
      );
    }
  });

  it("does not require scores for employees that are not selected", () => {
    const result = parse(
      { "5": { "10": "80", "11": "10" }, "6": {} },
      [5],
    );

    expect(result.success).toBe(true);
  });

  it("requires a valid period and template", () => {
    const result = bulkCreateEmployeeEvaluationSchema(
      t,
      criteria,
      [5],
    ).safeParse({
      periodId: 0,
      templateId: 0,
      scores: { "5": { "10": "80", "11": "10" } },
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ path: ["periodId"], message: "common.required" }),
          expect.objectContaining({ path: ["templateId"], message: "common.required" }),
        ]),
      );
    }
  });
});
