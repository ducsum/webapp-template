import { resolve } from "node:path";
import { scaffoldProduct } from "./scaffold.js";

function option(args: string[], name: string) {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === "--help" || command === "-h" || !command) {
    console.log("Product Factory\n\npnpm --filter @template/product-factory create --manifest <file> --out <directory>");
    return;
  }
  if (command !== "create") throw new Error("Unsupported command: " + command);
  const manifestPath = option(args, "--manifest");
  const outputPath = option(args, "--out");
  if (!manifestPath || !outputPath) throw new Error("Both --manifest and --out are required.");
  const result = await scaffoldProduct({ manifestPath: resolve(manifestPath), outputPath: resolve(outputPath) });
  console.log(JSON.stringify(result, null, 2));
  console.log("\nNext: cd " + result.outputPath + " && pnpm install && pnpm verify");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
