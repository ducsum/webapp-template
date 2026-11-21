import { scaffoldProduct } from "./scaffold.js";

function option(args: string[], name: string) {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === "--help" || command === "-h" || !command) {
    console.log("Product Factory\n\npnpm factory:approve -- --spec ./planning-output/product-spec.json --manifest ./planning-output/product.json --plan ./planning-output/implementation-plan.json --out ./planning-output/approval.json --approved-by \"Your name\"\npnpm factory:create -- --spec ./planning-output/product-spec.json --manifest ./planning-output/product.json --plan ./planning-output/implementation-plan.json --approval ./planning-output/approval.json --out ../workspace-starter");
    return;
  }
  if (command !== "create") throw new Error("Unsupported command: " + command);
  const manifestPath = option(args, "--manifest");
  const outputPath = option(args, "--out");
  const specificationPath = option(args, "--spec");
  const implementationPlanPath = option(args, "--plan");
  const approvalPath = option(args, "--approval");
  if (!manifestPath || !outputPath || !specificationPath || !implementationPlanPath || !approvalPath) {
    throw new Error("--spec, --manifest, --plan, --approval and --out are required. Create an explicit human approval first.");
  }
  const result = await scaffoldProduct({ manifestPath, outputPath, specificationPath, implementationPlanPath, approvalPath });
  console.log(JSON.stringify(result, null, 2));
  console.log("\nNext: cd " + result.outputPath + " && pnpm install && pnpm verify");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
