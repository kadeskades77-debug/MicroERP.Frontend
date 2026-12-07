import { permissions } from "../app/authorization";
import type { CurrentUser } from "../features/auth/types/auth.types";
import {
  EvaluationPeriodStatus,
  type EvaluationPeriodDto,
} from "../features/evaluation-period/types/evaluationPeriod.types";
import type { ApiResult } from "../services/api/types";

export function makeUser(
  overrides: Partial<CurrentUser> = {},
): CurrentUser {
  return {
    email: "tester@example.com",
    fullName: "Test User",
    roles: [],
    permissions: [permissions.employeeEvaluation.view],
    ...overrides,
  };
}

export function makePeriod(
  overrides: Partial<EvaluationPeriodDto> = {},
): EvaluationPeriodDto {
  return {
    id: 1,
    name: "January 2026",
    startDate: "2026-01-01",
    endDate: "2026-01-31",
    status: EvaluationPeriodStatus.Closed,
    isActive: false,
    ...overrides,
  };
}

export function apiSuccess<T>(data: T): ApiResult<T> {
  return { success: true, message: "", data };
}
