import { resolve } from "node:path";
import { runAgentTask } from "./index.js";
const [taskFile, workspace = process.cwd()] = process.argv.slice(2);
if (!taskFile) { process.stderr.write("Usage: pnpm agent:run -- <TASK.md> [workspace]\n"); process.exit(2); }
const result = await runAgentTask({ taskFile: resolve(taskFile), workspace: resolve(workspace), onStep: (step, message) => process.stdout.write("[agent " + step + "] " + message + "\n") });
process.stdout.write(JSON.stringify(result, null, 2) + "\n");
