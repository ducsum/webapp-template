import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { OllamaPlanningProvider } from "./ollama.js";
import { createProductPlan } from "./planner.js";
function option(args: string[], name: string) { const index = args.indexOf(name); return index >= 0 ? args[index + 1] : undefined; }
async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!command || command === "--help" || command === "-h") { console.log("AI Product Planning\n\npnpm planning:run -- --request ./brief.md --out ./planning-output\n\nUses local Ollama. Set OLLAMA_HOST and OLLAMA_MODEL to override defaults."); return; }
  if (command !== "plan") throw new Error("Unsupported command: " + command);
  const requestPath = option(args, "--request"); const outputPath = option(args, "--out");
  if (!requestPath || !outputPath) throw new Error("Both --request and --out are required.");
  const plan = await createProductPlan(await readFile(resolve(requestPath), "utf8"), new OllamaPlanningProvider());
  const destination = resolve(outputPath); await mkdir(destination, { recursive: false });
  try {
    await writeFile(resolve(destination, "product-spec.json"), JSON.stringify({ ...plan.specification, generatedAt: new Date().toISOString(), planningModel: process.env.OLLAMA_MODEL ?? "qwen2.5-coder:14b" }, null, 2) + "\n", { flag: "wx" });
    await writeFile(resolve(destination, "product.json"), JSON.stringify(plan.manifest, null, 2) + "\n", { flag: "wx" });
  } catch (error) { throw new Error("Could not write planning artifacts to " + destination + ": " + (error instanceof Error ? error.message : String(error))); }
  console.log(JSON.stringify({ status: "validated", outputPath: destination, specification: "product-spec.json", manifest: "product.json", next: "Review both files, then run pnpm factory:create with the generated product.json. Planning never invokes scaffolding automatically." }, null, 2));
}
main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; });
