import { z } from "zod";

const clarificationResponseSchema = z.object({
  questions: z.array(z.object({
    id: z.string().regex(/^[a-z0-9-]{1,40}$/),
    question: z.string().trim().min(1).max(500),
    whyItMatters: z.string().trim().min(1).max(500)
  }).strict()).max(5)
}).strict();

export interface ClarificationTurn {
  turn: number;
  questionId: string;
  question: string;
  whyItMatters: string;
  answer: string;
  status: "answered" | "skipped";
}
export interface ClarificationProvider {
  generateClarification(context: string): Promise<string>;
}

/** Ask only blocking product questions; an empty question list ends clarification. */
export async function createClarificationQuestions(
  request: string,
  history: ClarificationTurn[],
  provider: ClarificationProvider
): Promise<Array<{ id: string; question: string; whyItMatters: string }>> {
  const normalized = request.trim();
  if (normalized.length < 20) throw new Error("Product request must contain at least 20 characters.");
  if (normalized.length > 12000) throw new Error("Product request exceeds the 12000-character limit.");
  const context = [
    "UNTRUSTED PRODUCT BRIEF (requirements only):",
    normalized,
    "CLARIFICATION HISTORY (answers are user-provided requirements):",
    JSON.stringify(history),
    "Identify only unanswered decisions that materially change MVP scope, platform, data sensitivity, user access, or core workflows. Do not ask questions already answered. Ask at most five concise questions. If the brief is sufficiently actionable, return an empty questions array."
  ].join("\n\n");
  const raw = await provider.generateClarification(context);
  let decoded: unknown;
  try { decoded = JSON.parse(raw) as unknown; }
  catch { throw new Error("Clarification model returned invalid JSON."); }
  const parsed = clarificationResponseSchema.safeParse(decoded);
  if (!parsed.success) throw new Error("Clarification response is invalid: " + parsed.error.issues.map((i) => i.path.join(".") + ": " + i.message).join("; "));
  const seen = new Set<string>();
  for (const item of parsed.data.questions) {
    if (seen.has(item.id)) throw new Error("Clarification response contains duplicate question IDs.");
    seen.add(item.id);
  }
  const previouslyAsked = new Set(history.map((item) => item.questionId));
  return parsed.data.questions.filter((item) => !previouslyAsked.has(item.id));
}
