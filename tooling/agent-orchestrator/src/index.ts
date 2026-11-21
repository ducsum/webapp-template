export type PipelineStage =
  | "intake"
  | "scaffolding"
  | "implementation"
  | "verification"
  | "repair"
  | "review"
  | "awaiting_approval"
  | "deployment"
  | "complete"
  | "blocked";

export interface PipelineState {
  stage: PipelineStage;
  environment: "preview" | "staging" | "production";
  repairAttempts: number;
  maxRepairAttempts: number;
  approvedByHuman: boolean;
  lastFailure?: string;
}

export type PipelineEvent =
  | { type: "plan_accepted" }
  | { type: "scaffold_succeeded" }
  | { type: "implementation_completed" }
  | { type: "verification_passed"; qualityGate: { status: "passed"; failedChecks: 0 } }
  | { type: "verification_failed"; summary: string }
  | { type: "repair_completed" }
  | { type: "review_published" }
  | { type: "human_approved" }
  | { type: "human_rejected"; reason: string }
  | { type: "deployment_succeeded" }
  | { type: "deployment_failed"; summary: string };

export function createPipelineState(
  environment: PipelineState["environment"],
  maxRepairAttempts = 3
): PipelineState {
  if (!Number.isInteger(maxRepairAttempts) || maxRepairAttempts < 0) {
    throw new Error("maxRepairAttempts must be a non-negative integer.");
  }
  return {
    stage: "intake",
    environment,
    repairAttempts: 0,
    maxRepairAttempts,
    approvedByHuman: false
  };
}

export function transitionPipeline(
  state: PipelineState,
  event: PipelineEvent
): PipelineState {
  const next = { ...state };
  const invalid = (): never => {
    throw new Error("Event " + event.type + " is not valid during " + state.stage + ".");
  };

  switch (state.stage) {
    case "intake":
      if (event.type !== "plan_accepted") return invalid();
      next.stage = "scaffolding";
      return next;
    case "scaffolding":
      if (event.type !== "scaffold_succeeded") return invalid();
      next.stage = "implementation";
      return next;
    case "implementation":
      if (event.type !== "implementation_completed") return invalid();
      next.stage = "verification";
      return next;
    case "verification":
      if (event.type === "verification_passed") {
        if (event.qualityGate.status !== "passed" || event.qualityGate.failedChecks !== 0) return invalid();
        next.stage = "review";
        delete next.lastFailure;
        return next;
      }
      if (event.type !== "verification_failed") return invalid();
      next.repairAttempts += 1;
      next.lastFailure = event.summary;
      next.stage = next.repairAttempts > next.maxRepairAttempts ? "blocked" : "repair";
      return next;
    case "repair":
      if (event.type !== "repair_completed") return invalid();
      next.stage = "verification";
      return next;
    case "review":
      if (event.type !== "review_published") return invalid();
      next.stage = state.environment === "production" ? "awaiting_approval" : "deployment";
      return next;
    case "awaiting_approval":
      if (event.type === "human_rejected") {
        next.stage = "blocked";
        next.lastFailure = event.reason;
        return next;
      }
      if (event.type !== "human_approved") return invalid();
      next.approvedByHuman = true;
      next.stage = "deployment";
      return next;
    case "deployment":
      if (event.type === "deployment_failed") {
        next.stage = "blocked";
        next.lastFailure = event.summary;
        return next;
      }
      if (event.type !== "deployment_succeeded") return invalid();
      if (state.environment === "production" && !state.approvedByHuman) return invalid();
      next.stage = "complete";
      return next;
    case "complete":
    case "blocked":
      return invalid();
  }
}

export function canDeployToProduction(state: PipelineState): boolean {
  return state.environment !== "production" || state.approvedByHuman;
}
