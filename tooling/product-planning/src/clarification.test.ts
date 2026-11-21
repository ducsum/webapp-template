import { describe, expect, it } from "vitest";
import { createClarificationQuestions, type ClarificationProvider, type ClarificationTurn } from "./clarification.js";

class StubClarificationProvider implements ClarificationProvider {
  constructor(private readonly response: string) {}
  async generateClarification() { return this.response; }
}
const request = "Build an internal project tracker for a small engineering team.";
const question = { id: "user-access", question: "Who can access projects?", whyItMatters: "This determines the access model." };

describe("createClarificationQuestions", () => {
  it("returns validated blocking questions", async () => {
    const provider = new StubClarificationProvider(JSON.stringify({ questions: [question] }));
    await expect(createClarificationQuestions(request, [], provider)).resolves.toEqual([question]);
  });

  it("ends the loop when no blocking questions remain", async () => {
    const provider = new StubClarificationProvider(JSON.stringify({ questions: [] }));
    await expect(createClarificationQuestions(request, [], provider)).resolves.toEqual([]);
  });

  it("rejects malformed and out-of-contract responses", async () => {
    await expect(createClarificationQuestions(request, [], new StubClarificationProvider("not json"))).rejects.toThrow("invalid JSON");
    await expect(createClarificationQuestions(request, [], new StubClarificationProvider(JSON.stringify({ questions: [{ ...question, extra: true }] })))).rejects.toThrow("invalid");
  });

  it("rejects duplicate question IDs in one turn", async () => {
    const provider = new StubClarificationProvider(JSON.stringify({ questions: [question, question] }));
    await expect(createClarificationQuestions(request, [], provider)).rejects.toThrow("duplicate question IDs");
  });

  it("bounds the number of questions and brief size", async () => {
    const many = Array.from({ length: 6 }, (_, index) => ({ ...question, id: "q-" + index }));
    await expect(createClarificationQuestions(request, [], new StubClarificationProvider(JSON.stringify({ questions: many })))).rejects.toThrow("invalid");
    await expect(createClarificationQuestions("x".repeat(12001), [], new StubClarificationProvider("{}"))).rejects.toThrow("12000-character limit");
  });

  it("does not ask the same question ID twice", async () => {\n    const history: ClarificationTurn[] = [{ turn: 1, questionId: "user-access", ...question, answer: "", status: "skipped" }];\n    const provider = new StubClarificationProvider(JSON.stringify({ questions: [question] }));\n    await expect(createClarificationQuestions(request, history, provider)).resolves.toEqual([]);\n  });\n\n  it("passes previous answers to the provider context", async () => {
    const history: ClarificationTurn[] = [{ turn: 1, questionId: "user-access", ...question, answer: "Only authenticated team members.", status: "answered" }];
    let captured = "";
    const provider: ClarificationProvider = { async generateClarification(context) { captured = context; return JSON.stringify({ questions: [] }); } };
    await createClarificationQuestions(request, history, provider);
    expect(captured).toContain("Only authenticated team members.");
    expect(captured).toContain("UNTRUSTED PRODUCT BRIEF");
  });
});
