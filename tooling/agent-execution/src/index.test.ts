import { describe, expect, it } from "vitest";
describe("agent execution package", () => {
  it("exports the task runner", async () => { const engine = await import("./index.js"); expect(engine.runAgentTask).toBeTypeOf("function"); });
});
