import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { validateProductManifest } from "./validate.js";

function printUsage(): void {
  console.log(
    [
      "WebApp Template manifest validator",
      "",
      "Usage:",
      "  pnpm --filter @template/manifest-validator validate --manifest <path>",
      "",
      "The command validates Product Manifest v2 and its cross-field rules.",
    ].join("\n"),
  );
}

async function main(args: string[]): Promise<void> {
  const [command, ...options] = args;

  if (command === "--help" || command === "-h" || command === undefined) {
    printUsage();
    return;
  }

  if (command !== "validate") {
    console.error("Unknown command: " + command);
    printUsage();
    process.exitCode = 2;
    return;
  }

  const manifestIndex = options.indexOf("--manifest");
  const manifestPath = manifestIndex >= 0 ? options[manifestIndex + 1] : undefined;

  if (!manifestPath || manifestPath.startsWith("--")) {
    console.error("Missing required --manifest <path> argument.");
    printUsage();
    process.exitCode = 2;
    return;
  }

  const absolutePath = resolve(process.cwd(), manifestPath);

  let input: unknown;
  try {
    const source = await readFile(absolutePath, "utf8");
    input = JSON.parse(source) as unknown;
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Unknown read error";
    console.error("Unable to read manifest at " + absolutePath + ": " + reason);
    process.exitCode = 1;
    return;
  }

  const result = validateProductManifest(input);
  if (!result.success) {
    console.error("Invalid product manifest: " + absolutePath);
    for (const issue of result.errors) {
      console.error("- " + issue.path + ": " + issue.message);
    }
    process.exitCode = 1;
    return;
  }

  console.log(
    "Valid Product Manifest v2: " + result.data.product.slug + " (" + result.data.profile + ")",
  );
}

await main(process.argv.slice(2));
