import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { createClarificationQuestions, type ClarificationTurn } from "./clarification.js";
import { OllamaPlanningProvider } from "./ollama.js";
import { createProductPlan } from "./planner.js";
import { createImplementationPlan } from "./implementation.js";

function option(args: string[], name: string) {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}
function maxTurns(args: string[]): number {
  const value = Number(option(args, "--max-turns") ?? "5");
  if (!Number.isInteger(value) || value < 1 || value > 8) throw new Error("--max-turns must be an integer between 1 and 8.");
  return value;
}
async function writeArtifacts(outputPath: string, plan: Awaited<ReturnType<typeof createProductPlan>>, history?: ClarificationTurn[]) {
  const destination = resolve(outputPath);
  await mkdir(destination, { recursive: false });
  try {
    await writeFile(resolve(destination, "product-spec.json"), JSON.stringify({
      ...plan.specification,
      generatedAt: new Date().toISOString(),
      planningModel: process.env.OLLAMA_MODEL ?? "qwen2.5-coder:14b"
    }, null, 2) + "\n", { flag: "wx" });
    await writeFile(resolve(destination, "feature-map.json"), JSON.stringify({ productName: plan.specification.productName, ...plan.specification.featureMap }, null, 2) + "\n", { flag: "wx" });
    await writeFile(resolve(destination, "user-flows.json"), JSON.stringify({ productName: plan.specification.productName, ...plan.specification.userFlows }, null, 2) + "\n", { flag: "wx" });
    await writeFile(resolve(destination, "product.json"), JSON.stringify(plan.manifest, null, 2) + "\n", { flag: "wx" });
    if (history) await writeFile(resolve(destination, "clarification.json"), JSON.stringify({
      schemaVersion: 1,
      turns: history,
      unresolvedQuestions: plan.specification.openQuestions
    }, null, 2) + "\n", { flag: "wx" });
  } catch (error) {
    throw new Error("Could not write planning artifacts to " + destination + ": " + (error instanceof Error ? error.message : String(error)));
  }
  console.log(JSON.stringify({
    status: "validated",
    outputPath: destination,
    specification: "product-spec.json",
    featureMap: "feature-map.json",
    userFlows: "user-flows.json",
    manifest: "product.json",
    ...(history ? { clarification: "clarification.json", clarificationTurns: history.length } : {}),
    next: "Review the Product Specification, Feature Map, User Flows and manifest. Planning never invokes scaffolding automatically."
  }, null, 2));
}
async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === "--help" || command === "-h") {
    console.log("AI Product Planning\n\npnpm planning:run -- plan --request ./brief.md --out ./planning-output\npnpm planning:clarify -- --request ./brief.md --out ./planning-output [--max-turns 5]\npnpm planning:tasks -- --spec ./planning-output/product-spec.json --out ./planning-output/implementation-plan.json\n\nUses local Ollama. Set OLLAMA_HOST and OLLAMA_MODEL to override defaults.");
    return;
  }
  if (command === "tasks") {
    const specificationPath = option(args, "--spec");
    const outputPath = option(args, "--out");
    if (!specificationPath || !outputPath) throw new Error("Both --spec and --out are required for task generation.");
    const specification = JSON.parse(await readFile(resolve(specificationPath), "utf8")) as unknown;
    const plan = await createImplementationPlan(specification, new OllamaPlanningProvider());
    const destination = resolve(outputPath);
    await writeFile(destination, JSON.stringify(plan, null, 2) + "\n", { flag: "wx" });
    console.log(JSON.stringify({ status: "validated", outputPath: destination, epics: plan.epics.length, tasks: plan.tasks.length, executionOrder: plan.executionOrder }, null, 2));
    return;
  }
  if (command !== "plan" && command !== "clarify") throw new Error("Unsupported command: " + command);
  const requestPath = option(args, "--request");
  const outputPath = option(args, "--out");
  if (!requestPath || !outputPath) throw new Error("Both --request and --out are required.");
  const request = await readFile(resolve(requestPath), "utf8");
  const provider = new OllamaPlanningProvider();

  if (command === "plan") {
    const plan = await createProductPlan(request, provider);
    await writeArtifacts(outputPath, plan);
    return;
  }

  const turns: ClarificationTurn[] = [];
  const limit = maxTurns(args);
  const terminal = createInterface({ input: stdin, output: stdout });
  try {
    for (let turn = 1; turn <= limit; turn += 1) {
      const questions = await createClarificationQuestions(request, turns, provider);
      if (questions.length === 0) {
        console.log("No blocking clarification questions remain.");
        break;
      }
      console.log("\nClarification round " + turn + "/" + limit);
      for (const item of questions) {
        console.log("\n" + item.question + "\nWhy it matters: " + item.whyItMatters);
        const answer = (await terminal.question("Your answer (or type 'skip'): ")).trim();
        const skipped = !answer || answer.toLowerCase() === "skip";
        turns.push({
          turn,
          questionId: item.id,
          question: item.question,
          whyItMatters: item.whyItMatters,
          answer: skipped ? "" : answer.slice(0, 2000),
          status: skipped ? "skipped" : "answered"
        });
      }
    }
  } finally {
    terminal.close();
  }

  const answeredTurns = turns.filter((item) => item.status === "answered");
  const answeredContext = answeredTurns.length
    ? request + "\n\nUSER CLARIFICATION ANSWERS (authoritative product requirements):\n" + answeredTurns.map((item) => "- " + item.question + "\n  Answer: " + item.answer).join("\n")
    : request;
  const plan = await createProductPlan(answeredContext, provider);
  await writeArtifacts(outputPath, plan, turns);
}
main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
