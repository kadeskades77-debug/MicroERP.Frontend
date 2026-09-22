import type { ApiResult } from "../../../services/api/types";

export interface ResetPasswordResultDto {
  password: string;
}

export type ResetPasswordResponse = ApiResult<ResetPasswordResultDto>;
