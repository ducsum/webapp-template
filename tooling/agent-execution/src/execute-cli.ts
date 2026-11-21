import { resolve } from "node:path";
import { executeImplementationPlan } from "./execution.js";

function option(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}
const args = process.argv.slice(2);
const planPath = option(args, "--plan");
const workspace = option(args, "--workspace") ?? process.cwd();
const statePath = option(args, "--state");
if (args.includes("--help") || args.includes("-h") || !planPath) {
  process.stdout.write("Agent task execution\n\nUsage: pnpm agent:execute -- --plan ./planning-output/implementation-plan.json --workspace ./generated-product [--resume] [--state ./state.json]\n\nExecutes tasks in validated dependency order, persists progress and requires structured acceptance evidence. Uses local Ollama through Agent Execution.\n");
  if (!planPath) process.exit(args.includes("--help") || args.includes("-h") ? 0 : 2);
} else {
  const result = await executeImplementationPlan({
    planPath: resolve(planPath),
    workspace: resolve(workspace),
    statePath: statePath ? resolve(statePath) : undefined,
    resume: args.includes("--resume"),
    onProgress: (record, index, total) => {
      process.stdout.write("[" + index + "/" + total + "] " + record.taskId + ": " + record.status +
        (record.error ? " — " + record.error : "") + "\n");
    }
  });
  process.stdout.write(JSON.stringify({
    status: result.state.status,
    completed: result.state.tasks.filter((task) => task.status === "completed").length,
    total: result.state.tasks.length,
    statePath: result.statePath
  }, null, 2) + "\n");
}
