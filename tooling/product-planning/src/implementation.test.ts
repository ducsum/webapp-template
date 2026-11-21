import { describe, expect, it } from "vitest";
import { createImplementationPlan } from "./implementation.js";

const specification = {
  schemaVersion: 1,
  productName: "Project Tracker",
  executiveSummary: "Track engineering projects and work.",
  problemStatement: "Teams need a shared project view.",
  targetUsers: [{ name: "Engineer", description: "Builds project deliverables." }],
  features: [
    { id: "project-crud", name: "Project management", description: "Create and update projects.", priority: "must-have", rationale: "Core workflow." },
    { id: "task-board", name: "Task board", description: "Track tasks.", priority: "must-have", rationale: "Core workflow." }
  ],
  workflows: [{ name: "Create project", actor: "Engineer", steps: ["Open projects", "Create project"], outcome: "Project is saved." }],
  dataEntities: [{ name: "Project", purpose: "Stores project data.", fields: ["name"] }],
  nonFunctionalRequirements: [],
  acceptanceCriteria: ["An engineer can create a project."],
  assumptions: [],
  openQuestions: []
};

class StubProvider {
  constructor(private readonly response: unknown) {}
  async generate() { return JSON.stringify(this.response); }
}
const validPlan = {
  schemaVersion: 1,
  productName: "Project Tracker",
  summary: "Deliver the project and task workflows.",
  epics: [
    { id: "project-foundation", title: "Project foundation", goal: "Enable project management.", featureIds: ["project-crud"] },
    { id: "task-workflow", title: "Task workflow", goal: "Enable task tracking.", featureIds: ["task-board"] }
  ],
  tasks: [
    { id: "project-api", epicId: "project-foundation", title: "Implement project API", description: "Add project persistence and endpoints.", featureIds: ["project-crud"], dependsOn: [], acceptanceCriteria: ["Project can be created and retrieved."], priority: "must-have", estimatedComplexity: "m" },
    { id: "task-api", epicId: "task-workflow", title: "Implement task API", description: "Add task persistence and endpoints.", featureIds: ["task-board"], dependsOn: ["project-api"], acceptanceCriteria: ["Tasks can be assigned to a project."], priority: "must-have", estimatedComplexity: "m" }
  ]
};

describe("createImplementationPlan", () => {
  it("validates a plan and derives a topological execution order", async () => {
    const result = await createImplementationPlan(specification, new StubProvider(validPlan));
    expect(result.executionOrder).toEqual(["project-api", "task-api"]);
  });
  it("accepts persisted product specification provenance metadata", async () => {\n    const artifact = { ...specification, generatedAt: "2026-11-21T00:00:00.000Z", planningModel: "qwen2.5-coder:14b" };\n    await expect(createImplementationPlan(artifact, new StubProvider(validPlan))).resolves.toMatchObject({ productName: "Project Tracker" });\n  });\n  it("rejects invalid specifications and malformed model JSON", async () => {
    await expect(createImplementationPlan({}, new StubProvider(validPlan))).rejects.toThrow("Product Specification is invalid");
    await expect(createImplementationPlan(specification, { async generate() { return "not json"; } })).rejects.toThrow("invalid JSON");
  });
  it("rejects missing feature coverage and unknown dependencies", async () => {
    const missing = { ...validPlan, tasks: [validPlan.tasks[0]] };
    await expect(createImplementationPlan(specification, new StubProvider(missing))).rejects.toThrow("not covered");
    const unknown = structuredClone(validPlan);
    unknown.tasks[1].dependsOn = ["missing-task"];
    await expect(createImplementationPlan(specification, new StubProvider(unknown))).rejects.toThrow("unknown task");
  });
  it("rejects cyclic task dependencies", async () => {
    const cyclic = structuredClone(validPlan);
    cyclic.tasks[0].dependsOn = ["task-api"];
    await expect(createImplementationPlan(specification, new StubProvider(cyclic))).rejects.toThrow("cycle");
  });
  it("rejects duplicate task IDs and mismatched product names", async () => {
    const duplicate = structuredClone(validPlan);
    duplicate.tasks[1].id = duplicate.tasks[0].id;
    await expect(createImplementationPlan(specification, new StubProvider(duplicate))).rejects.toThrow("duplicate task IDs");
    await expect(createImplementationPlan(specification, new StubProvider({ ...validPlan, productName: "Other" }))).rejects.toThrow("must match");
  });
});
