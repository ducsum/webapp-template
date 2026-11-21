import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { scaffoldProduct, shouldCopyTemplateEntry } from "./scaffold.js";
import { createProductApproval } from "./approval.js";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const temporaryDirectories: string[] = [];

async function approvedInputs(manifestPath: string, directory: string) {
  const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as { product: { name: string } };
  const specificationPath = join(directory, "product-spec.json");
  const implementationPlanPath = join(directory, "implementation-plan.json");
  const approvalPath = join(directory, "approval.json");
  await writeFile(specificationPath, JSON.stringify({ productName: manifest.product.name }));
  await writeFile(implementationPlanPath, JSON.stringify({ productName: manifest.product.name }));
  await createProductApproval({
    specificationPath, manifestPath, implementationPlanPath, approvalPath,
    approvedBy: "CI test reviewer", decision: "approved"
  });
  return { specificationPath, implementationPlanPath, approvalPath };
}

async function createOutput() {
  const directory = await mkdtemp(join(tmpdir(), "product-factory-"));
  temporaryDirectories.push(directory);
  return join(directory, "generated-product");
}

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((directory) =>
    rm(directory, { recursive: true, force: true })
  ));
});

describe("product scaffolder", () => {
  it("excludes repository-only build and test artifacts from copied templates", () => {
    const root = join(repositoryRoot, "templates/web-saas");
    expect(shouldCopyTemplateEntry(root, join(root, "src/app/page.tsx"))).toBe(true);
    expect(shouldCopyTemplateEntry(root, join(root, "node_modules/next/package.json"))).toBe(false);
    expect(shouldCopyTemplateEntry(root, join(root, ".next/server/app.js"))).toBe(false);
    expect(shouldCopyTemplateEntry(root, join(root, "test-results/review.json"))).toBe(false);
    expect(shouldCopyTemplateEntry(root, join(root, "product.example.json"))).toBe(false);
  });

  it("generates an independent web product and AI context only with approval", async () => {
    const outputPath = await createOutput();
    const manifestPath = join(repositoryRoot, "templates/web-saas/product.example.json");
    const approval = await approvedInputs(manifestPath, dirname(outputPath));
    const result = await scaffoldProduct({ manifestPath, outputPath, ...approval });

    expect(result.applications).toEqual(["apps/web"]);
    await expect(stat(join(outputPath, "apps/web/src/app/page.tsx"))).resolves.toBeDefined();
    await expect(stat(join(outputPath, "packages/contracts/package.json"))).resolves.toBeDefined();
    await expect(stat(join(outputPath, "tsconfig.base.json"))).resolves.toBeDefined();
    await expect(stat(join(outputPath, "docs/ai/TASKS.md"))).resolves.toBeDefined();
    const product = JSON.parse(await readFile(join(outputPath, "product.json"), "utf8")) as { product: { slug: string } };
    expect(product.product.slug).toBe("workspace-starter");
  });

  it("scaffolds selected module contracts and approval provenance", async () => {
    const manifest = JSON.parse(await readFile(join(repositoryRoot, "templates/web-saas/product.example.json"), "utf8")) as Record<string, unknown>;
    manifest.modules = ["auth", "rbac", "file", "notification", "audit-log"].map((id) => ({ id, version: "0.1.0" }));
    const directory = await mkdtemp(join(tmpdir(), "product-factory-modules-"));
    temporaryDirectories.push(directory);
    const manifestPath = join(directory, "product.json");
    await writeFile(manifestPath, JSON.stringify(manifest));
    const outputPath = join(directory, "generated-product");
    const approval = await approvedInputs(manifestPath, directory);
    const result = await scaffoldProduct({ manifestPath, outputPath, ...approval });
    expect(result.modules.map((module) => module.id)).toEqual(["audit-log", "auth", "file", "notification", "rbac"]);
    await expect(stat(join(outputPath, "packages/modules/auth/index.ts"))).resolves.toBeDefined();
    const provenance = JSON.parse(await readFile(join(outputPath, "FACTORY-PROVENANCE.json"), "utf8")) as {
      modules: Array<{ id: string }>; manifestSha256: string; generatorVersion: string;
      approval: { approvedBy: string; artifacts: { implementationPlanSha256: string } };
    };
    expect(provenance.modules).toHaveLength(5);
    expect(provenance.manifestSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(provenance.generatorVersion).toBe("0.1.0");
    expect(provenance.approval.approvedBy).toBe("CI test reviewer");
    expect(provenance.approval.artifacts.implementationPlanSha256).toMatch(/^[a-f0-9]{64}$/);
  });

  it("composes web, Expo and Fastify for a web-mobile product", async () => {
    const manifest = JSON.parse(await readFile(join(repositoryRoot, "templates/web-saas/product.example.json"), "utf8")) as Record<string, unknown>;
    manifest.profile = "web-mobile";
    manifest.template = { id: "universal-product", version: "0.1.0" };
    manifest.platforms = {
      web: { enabled: true, framework: "nextjs" },
      mobile: { enabled: true, framework: "expo", targets: ["ios", "android"] }
    };
    manifest.backend = { mode: "api-service", framework: "fastify" };
    const directory = await mkdtemp(join(tmpdir(), "product-factory-manifest-"));
    temporaryDirectories.push(directory);
    const manifestPath = join(directory, "product.json");
    await writeFile(manifestPath, JSON.stringify(manifest));
    const outputPath = join(directory, "generated-product");
    const approval = await approvedInputs(manifestPath, directory);
    const result = await scaffoldProduct({ manifestPath, outputPath, ...approval });
    expect(result.applications).toEqual(["apps/web", "apps/mobile", "apps/api"]);
    await expect(stat(join(outputPath, "apps/mobile/app/_layout.tsx"))).resolves.toBeDefined();
    await expect(stat(join(outputPath, "apps/api/src/server.ts"))).resolves.toBeDefined();
    await expect(stat(join(outputPath, "tsconfig.base.json"))).resolves.toBeDefined();
  });
});
