import { createHash } from "node:crypto";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

export interface ProductApproval {
  schemaVersion: 1;
  decision: "approved" | "rejected";
  approvedBy: string;
  decidedAt: string;
  productName: string;
  artifacts: {
    specificationSha256: string;
    manifestSha256: string;
    implementationPlanSha256: string;
  };
  reason?: string;
}
export interface ApprovalArtifactPaths {
  specificationPath: string;
  manifestPath: string;
  implementationPlanPath: string;
}
async function sha256(path: string): Promise<string> {
  return createHash("sha256").update(await readFile(resolve(path))).digest("hex");
}
async function readJson(path: string): Promise<Record<string, unknown>> {
  const value: unknown = JSON.parse(await readFile(resolve(path), "utf8"));
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Approval input must be a JSON object: " + path);
  return value as Record<string, unknown>;
}
export async function createProductApproval(
  paths: ApprovalArtifactPaths & { approvalPath: string; approvedBy: string; decision: "approved" | "rejected"; reason?: string }
): Promise<ProductApproval> {
  const approvedBy = paths.approvedBy.trim();
  if (!approvedBy || approvedBy.length > 160) throw new Error("approvedBy must contain 1–160 characters.");
  const [spec, manifest, plan] = await Promise.all([
    readJson(paths.specificationPath), readJson(paths.manifestPath), readJson(paths.implementationPlanPath)
  ]);
  const product = manifest.product;
  const manifestProductName = product && typeof product === "object" && !Array.isArray(product)
    ? (product as Record<string, unknown>).name : undefined;
  const productName = typeof spec.productName === "string" ? spec.productName : manifestProductName;
  if (typeof productName !== "string" || !productName.trim() ||
      manifestProductName !== productName || plan.productName !== productName) {
    throw new Error("Product name must match across Product Specification, Product Manifest and Implementation Plan.");
  }
  if (paths.decision === "rejected" && !paths.reason?.trim()) throw new Error("A rejection reason is required.");
  const approval: ProductApproval = {
    schemaVersion: 1,
    decision: paths.decision,
    approvedBy,
    decidedAt: new Date().toISOString(),
    productName,
    artifacts: {
      specificationSha256: await sha256(paths.specificationPath),
      manifestSha256: await sha256(paths.manifestPath),
      implementationPlanSha256: await sha256(paths.implementationPlanPath)
    },
    ...(paths.reason?.trim() ? { reason: paths.reason.trim().slice(0, 2000) } : {})
  };
  const target = resolve(paths.approvalPath);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, JSON.stringify(approval, null, 2) + "\n", { flag: "wx" });
  return approval;
}
export async function validateProductApproval(
  paths: ApprovalArtifactPaths & { approvalPath: string }
): Promise<ProductApproval> {
  const approval = await readJson(paths.approvalPath) as unknown as ProductApproval;
  if (approval.schemaVersion !== 1 || (approval.decision !== "approved" && approval.decision !== "rejected") ||
      typeof approval.approvedBy !== "string" || !approval.approvedBy.trim() ||
      !approval.artifacts || typeof approval.artifacts !== "object") {
    throw new Error("Approval artifact is malformed or has an unsupported schema.");
  }
  if (approval.decision !== "approved") throw new Error("Scaffolding is blocked: product plan was rejected.");
  const [specificationSha256, manifestSha256, implementationPlanSha256] = await Promise.all([
    sha256(paths.specificationPath), sha256(paths.manifestPath), sha256(paths.implementationPlanPath)
  ]);
  if (approval.artifacts.specificationSha256 !== specificationSha256 ||
      approval.artifacts.manifestSha256 !== manifestSha256 ||
      approval.artifacts.implementationPlanSha256 !== implementationPlanSha256) {
    throw new Error("Approval is stale: Product Specification, Manifest or Implementation Plan changed after review.");
  }
  return approval;
}
