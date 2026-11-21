import { spawn } from "node:child_process";
import { lstat, mkdir, readFile, realpath, writeFile } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";
type ToolCall = { function: { name: string; arguments: Record<string, unknown> } };
type OllamaMessage = { role: string; content?: string; tool_name?: string; tool_calls?: ToolCall[] };
export interface AgentOptions { taskFile: string; workspace: string; model?: string; ollamaUrl?: string; maxSteps?: number; commandAllowlist?: readonly string[]; onStep?: (step: number, message: string) => void }
export interface AgentResult { steps: number; summary: string; toolCalls: number }
const tools = [
  { type: "function", function: { name: "read_file", description: "Read a text file inside the workspace.", parameters: { type: "object", properties: { path: { type: "string" } }, required: ["path"] } } },
  { type: "function", function: { name: "write_file", description: "Create or replace a text file inside the workspace.", parameters: { type: "object", properties: { path: { type: "string" }, content: { type: "string" } }, required: ["path", "content"] } } },
  { type: "function", function: { name: "run_command", description: "Run an approved executable with an argument array in the workspace.", parameters: { type: "object", properties: { command: { type: "string" }, args: { type: "array", items: { type: "string" } } }, required: ["command", "args"] } } }
];
async function safePath(root: string, input: string, forWrite = false): Promise<string> {
  const canonicalRoot = await realpath(root);
  const path = resolve(canonicalRoot, input);
  const rel = relative(canonicalRoot, path);
  if (!rel || rel === ".." || rel.startsWith(".." + sep)) throw new Error("Path must stay inside the workspace.");
  if (/(^|[\\/])(\.git|node_modules|\.env(?:\.|$)|\.ssh|\.aws)([\\/]|$)/i.test(rel)) throw new Error("Access to protected paths is blocked.");
  if (forWrite) {
    const segments = rel.split(sep);
    const filename = segments.pop();
    if (!filename) throw new Error("A file name is required.");
    let parent = canonicalRoot;
    for (const segment of segments) {
      const candidate = resolve(parent, segment);
      try {
        const info = await lstat(candidate);
        if (info.isSymbolicLink() || !info.isDirectory()) throw new Error("Workspace path contains a symlink or non-directory.");
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
        await mkdir(candidate);
      }
      parent = await realpath(candidate);
      const parentRel = relative(canonicalRoot, parent);
      if (parentRel === ".." || parentRel.startsWith(".." + sep)) throw new Error("Parent directory escapes the workspace.");
    }
    const target = resolve(parent, filename);
    try { if ((await lstat(target)).isSymbolicLink()) throw new Error("Cannot write through a symlink."); }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
    return target;
  }
  const actual = await realpath(path);
  const actualRel = relative(canonicalRoot, actual);
  if (!actualRel || actualRel === ".." || actualRel.startsWith(".." + sep)) throw new Error("Symlink escapes the workspace.");
  return actual;
}
function run(command: string, args: string[], cwd: string, timeoutMs = 120_000): Promise<string> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { cwd, shell: false, env: { PATH: process.env.PATH ?? "", HOME: process.env.HOME ?? "", SystemRoot: process.env.SystemRoot ?? "", PATHEXT: process.env.PATHEXT ?? ".COM;.EXE;.BAT;.CMD", TEMP: process.env.TEMP ?? "", TMP: process.env.TMP ?? "", USERPROFILE: process.env.USERPROFILE ?? "" }, stdio: ["ignore", "pipe", "pipe"] });
    let output = ""; const collect = (chunk: Buffer) => { output = (output + chunk.toString()).slice(-24_000); };
    child.stdout.on("data", collect); child.stderr.on("data", collect);
    const timer = setTimeout(() => child.kill("SIGTERM"), timeoutMs);
    child.on("error", (error) => { clearTimeout(timer); reject(error); });
    child.on("close", (code) => { clearTimeout(timer); resolvePromise("exitCode=" + code + "\n" + output); });
  });
}
export async function runAgentTask(options: AgentOptions): Promise<AgentResult> {
  const workspace = resolve(options.workspace); const task = await readFile(resolve(options.taskFile), "utf8");
  const baseUrl = (options.ollamaUrl ?? process.env.OLLAMA_HOST ?? "http://127.0.0.1:11434").replace(/\/$/, "");
  const model = options.model ?? process.env.OLLAMA_MODEL ?? "qwen2.5-coder:14b"; const maxSteps = Math.min(64, Math.max(1, options.maxSteps ?? 24));
  const allowlist = new Set(options.commandAllowlist ?? ["pnpm", "node", "git", "python", "python3"]);
  const messages: OllamaMessage[] = [
    { role: "system", content: "You are a software engineering agent. Read the task, inspect relevant files, implement the smallest complete solution, run tests and fix failures. Use tools only. Never access secrets, .git or node_modules. Never deploy, publish, push, or run destructive commands. Commands run without a shell and must use an approved executable. Stop and report blockers honestly." },
    { role: "user", content: "WORKSPACE: " + workspace + "\nTASK:\n" + task + "\nStart by inspecting project instructions and task-relevant files. Finish with a concise summary and verification results." }
  ];
  let toolCalls = 0;
  for (let step = 1; step <= maxSteps; step++) {
    options.onStep?.(step, "Calling " + model);
    const response = await fetch(baseUrl + "/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ model, messages, tools, stream: false, options: { temperature: 0.1 } }) });
    if (!response.ok) throw new Error("Ollama API " + response.status + ": " + (await response.text()).slice(0, 2000));
    const payload = await response.json() as { message?: OllamaMessage }; const message = payload.message;
    if (!message) throw new Error("Ollama returned no message.");
    messages.push(message);
    if (!message.tool_calls?.length) return { steps: step, summary: message.content ?? "Agent finished without a summary.", toolCalls };
    for (const call of message.tool_calls) {
      toolCalls++; const args = call.function.arguments; let result: string;
      try {
        if (call.function.name === "read_file") {
          const path = await safePath(workspace, String(args.path ?? "")); result = (await readFile(path, "utf8")).slice(0, 30_000);
        } else if (call.function.name === "write_file") {
          const path = await safePath(workspace, String(args.path ?? ""), true); const fileContent = String(args.content ?? ""); if (Buffer.byteLength(fileContent, "utf8") > 1_000_000) throw new Error("File write exceeds the 1 MB limit."); await mkdir(dirname(path), { recursive: true }); await writeFile(path, fileContent, "utf8"); result = "Wrote " + relative(workspace, path);
        } else if (call.function.name === "run_command") {
          const command = String(args.command ?? ""); const commandArgs = Array.isArray(args.args) ? args.args.map(String) : [];
          if (!allowlist.has(command)) throw new Error("Executable is not allowlisted: " + command);
          if (["sudo", "shutdown", "reboot"].includes(command) || (command === "git" && commandArgs.some((arg) => ["push", "reset", "clean"].includes(arg))) || (command === "pnpm" && commandArgs[0] === "publish")) throw new Error("Potentially destructive command blocked.");
          const fullCommand = [command, ...commandArgs].join(" ");
          if (/(^|\s)(sudo|shutdown|reboot)(\s|$)|(^|\s)git\s+(push|reset|clean)(\s|$)|(^|\s)pnpm\s+publish(\s|$)|(^|\s)rm\s+-rf(\s|$)/i.test(fullCommand)) throw new Error("Potentially destructive command blocked.");
          result = await run(command, commandArgs, workspace);
        } else throw new Error("Unknown tool: " + call.function.name);
      } catch (error) { result = "TOOL_ERROR: " + (error instanceof Error ? error.message : String(error)); }
      messages.push({ role: "tool", tool_name: call.function.name, content: result });
    }
  }
  throw new Error("Agent reached maxSteps=" + maxSteps + " without completing the task.");
}
