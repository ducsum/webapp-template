import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createProductApproval, validateProductApproval } from "./approval.js";

const roots: string[] = [];
afterEach(async () => Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true }))));
async function fixture() {
  const root = await mkdtemp(join(tmpdir(), "product-approval-"));
  roots.push(root);
  const specificationPath = join(root, "product-spec.json");
  const manifestPath = join(root, "product.json");
  const implementationPlanPath = join(root, "implementation-plan.json");
  const approvalPath = join(root, "approval.json");
  await writeFile(specificationPath, JSON.stringify({ productName: "Example" }));
  await writeFile(manifestPath, JSON.stringify({ product: { name: "Example" } }));
  await writeFile(implementationPlanPath, JSON.stringify({ productName: "Example" }));
  return { root, specificationPath, manifestPath, implementationPlanPath, approvalPath };
}
describe("product approval gate", () => {
  it("binds approval to exact specification, manifest and implementation plan bytes", async () => {
    const f = await fixture();
    const record = await createProductApproval({ ...f, approvedBy: "Product owner", decision: "approved" });
    expect(record.artifacts.manifestSha256).toMatch(/^[a-f0-9]{64}$/);
    await expect(validateProductApproval(f)).resolves.toMatchObject({ decision: "approved", approvedBy: "Product owner" });
  });
  it("rejects an approval after any reviewed artifact changes", async () => {
    const f = await fixture();
    await createProductApproval({ ...f, approvedBy: "Product owner", decision: "approved" });
    await writeFile(f.manifestPath, JSON.stringify({ product: { name: "Changed" } }));
    await expect(validateProductApproval(f)).rejects.toThrow("Approval is stale");
  });
  it("blocks a rejected plan", async () => {
    const f = await fixture();
    await createProductApproval({ ...f, approvedBy: "Product owner", decision: "rejected", reason: "Scope needs revision" });
    await expect(validateProductApproval(f)).rejects.toThrow("product plan was rejected");
  });
  it("requires a reason when rejecting", async () => {
    const f = await fixture();
    await expect(createProductApproval({ ...f, approvedBy: "Product owner", decision: "rejected" })).rejects.toThrow("rejection reason");
  });
  it("rejects mismatched product names", async () => {
    const f = await fixture();
    await writeFile(f.implementationPlanPath, JSON.stringify({ productName: "Other" }));
    await expect(createProductApproval({ ...f, approvedBy: "Product owner", decision: "approved" })).rejects.toThrow("Product name must match");
  });
});
