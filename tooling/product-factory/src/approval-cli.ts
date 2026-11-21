import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { resolve } from "node:path";
import { createProductApproval } from "./approval.js";

function option(args: string[], name: string): string | undefined {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}
async function main() {
  const args = process.argv.slice(2);
  const specificationPath = option(args, "--spec");
  const manifestPath = option(args, "--manifest");
  const implementationPlanPath = option(args, "--plan");
  const approvalPath = option(args, "--out");
  const approvedBy = option(args, "--approved-by");
  const decision = option(args, "--decision") ?? "approve";
  const reason = option(args, "--reason");
  if (!specificationPath || !manifestPath || !implementationPlanPath || !approvalPath || !approvedBy ||
      (decision !== "approve" && decision !== "reject")) {
    throw new Error("Usage: pnpm factory:approve -- --spec product-spec.json --manifest product.json --plan implementation-plan.json --out approval.json --approved-by \"Human reviewer\" [--decision approve|reject] [--reason \"...\"]");
  }
  const rl = createInterface({ input: stdin, output: stdout });
  try {
    const phrase = decision === "approve" ? "APPROVE" : "REJECT";
    const confirmation = await rl.question("Review the exact spec, manifest and plan. Type '" + phrase + "' to record this decision: ");
    if (confirmation.trim() !== phrase) throw new Error("Approval decision was not confirmed; no artifact was written.");
  } finally {
    rl.close();
  }
  const result = await createProductApproval({
    specificationPath: resolve(specificationPath), manifestPath: resolve(manifestPath),
    implementationPlanPath: resolve(implementationPlanPath), approvalPath: resolve(approvalPath),
    approvedBy, decision: decision === "approve" ? "approved" : "rejected", reason
  });
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
}
main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
