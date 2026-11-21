import { describe, expect, it } from "vitest";
import { canDeployToProduction, createPipelineState, transitionPipeline } from "./index.js";

function toReview(environment: "preview" | "staging" | "production") {
  let state = createPipelineState(environment);
  state = transitionPipeline(state, { type: "plan_accepted" });
  state = transitionPipeline(state, { type: "scaffold_succeeded" });
  state = transitionPipeline(state, { type: "implementation_completed" });
  state = transitionPipeline(state, { type: "verification_passed", qualityGate: { status: "passed", failedChecks: 0 } });
  return transitionPipeline(state, { type: "review_published" });
}

describe("AI delivery state machine", () => {
  it("automatically advances preview builds after review", () => {
    const state = toReview("preview");
    expect(state.stage).toBe("deployment");
    expect(canDeployToProduction(state)).toBe(true);
  });

  it("rejects a verification pass when the unified quality gate has failures", () => {
    let state = createPipelineState("staging");
    state = transitionPipeline(state, { type: "plan_accepted" });
    state = transitionPipeline(state, { type: "scaffold_succeeded" });
    state = transitionPipeline(state, { type: "implementation_completed" });
    expect(() => transitionPipeline(state, {
      type: "verification_passed",
      qualityGate: { status: "failed", failedChecks: 1 }
    } as unknown as import("./index.js").PipelineEvent)).toThrow();
  });

  it("requires explicit human approval before production deployment", () => {
    let state = toReview("production");
    expect(state.stage).toBe("awaiting_approval");
    expect(canDeployToProduction(state)).toBe(false);
    state = transitionPipeline(state, { type: "human_approved" });
    expect(state.stage).toBe("deployment");
    expect(canDeployToProduction(state)).toBe(true);
    state = transitionPipeline(state, { type: "deployment_succeeded" });
    expect(state.stage).toBe("complete");
  });

  it("blocks after the repair budget is exhausted", () => {
    let state = createPipelineState("staging", 1);
    state = transitionPipeline(state, { type: "plan_accepted" });
    state = transitionPipeline(state, { type: "scaffold_succeeded" });
    state = transitionPipeline(state, { type: "implementation_completed" });
    state = transitionPipeline(state, { type: "verification_failed", summary: "first failure" });
    expect(state.stage).toBe("repair");
    state = transitionPipeline(state, { type: "repair_completed" });
    state = transitionPipeline(state, { type: "verification_failed", summary: "second failure" });
    expect(state.stage).toBe("blocked");
    expect(state.lastFailure).toBe("second failure");
  });

  it("rejects events that skip pipeline gates", () => {
    const state = createPipelineState("production");
    expect(() => transitionPipeline(state, { type: "deployment_succeeded" })).toThrow();
  });

  it("supports explicit production rejection", () => {
    const state = transitionPipeline(toReview("production"), {
      type: "human_rejected",
      reason: "Visual regression"
    });
    expect(state.stage).toBe("blocked");
    expect(state.lastFailure).toBe("Visual regression");
  });
});
