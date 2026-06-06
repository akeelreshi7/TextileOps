/**
 * Custom error classes for plan enforcement.
 * Used by PlanGuard and PlanService to return structured, actionable errors.
 */

export type PlanErrorCode =
  | "PLAN_LIMIT_EXCEEDED"
  | "WORKSPACE_READ_ONLY"
  | "FEATURE_NOT_AVAILABLE";

export class PlanLimitError extends Error {
  public readonly code: PlanErrorCode;
  public readonly planName: string;
  public readonly resource?: string;
  public readonly limit?: number;
  public readonly current?: number;

  constructor(opts: {
    code: PlanErrorCode;
    message: string;
    planName: string;
    resource?: string;
    limit?: number;
    current?: number;
  }) {
    super(opts.message);
    this.name = "PlanLimitError";
    this.code = opts.code;
    this.planName = opts.planName;
    this.resource = opts.resource;
    this.limit = opts.limit;
    this.current = opts.current;
  }
}
