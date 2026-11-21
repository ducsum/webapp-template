import { cp, copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { validateProductManifest } from "@template/manifest-validator";
import { validateProductApproval } from "./approval.js";
import { resolveModules, type ModuleSelection } from "@template/module-factory";
import { resolveTemplate, validateTemplateCatalog } from "./registry.js";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
export interface ScaffoldOptions { manifestPath: string; outputPath: string; approvalPath: string; specificationPath: string; implementationPlanPath: string }

const excludedDirectoryNames = new Set([
  ".git", "node_modules", ".next", ".expo", "dist", "build", ".turbo",
  "coverage", "playwright-report", "test-results", ".cache"
]);

export function shouldCopyTemplateEntry(sourceRoot: string, candidatePath: string) {
  const pathFromRoot = relative(sourceRoot, candidatePath);
  if (!pathFromRoot) return true;
  const segments = pathFromRoot.split(sep);
  if (segments.some((segment) => excludedDirectoryNames.has(segment))) return false;
  const name = basename(candidatePath);
  return name !== "product.example.json" && !name.endsWith(".tsbuildinfo");
}

export async function scaffoldProduct(options: ScaffoldOptions) {
  const manifestPath = resolve(repositoryRoot, options.manifestPath);
  const approval = await validateProductApproval({
    approvalPath: resolve(repositoryRoot, options.approvalPath),
    specificationPath: resolve(repositoryRoot, options.specificationPath),
    manifestPath,
    implementationPlanPath: resolve(repositoryRoot, options.implementationPlanPath)
  });
  const outputPath = resolve(repositoryRoot, options.outputPath);
  const outputRelative = relative(repositoryRoot, outputPath);
  if (outputRelative === "" || (!outputRelative.startsWith(".." + sep) && outputRelative !== ".." && !isAbsolute(outputRelative))) throw new Error("Output must be outside the template repository.");
  validateTemplateCatalog();
  const manifestSource = await readFile(manifestPath, "utf8");
  const manifestSha256 = createHash("sha256").update(manifestSource).digest("hex");
  const parsed = validateProductManifest(JSON.parse(manifestSource) as unknown);
  if (!parsed.success) throw new Error("Invalid product manifest:\n" + parsed.errors.map((issue) => issue.path + ": " + issue.message).join("\n"));
  const manifest = parsed.data;
  const template = resolveTemplate(manifest.template.id, manifest.template.version, manifest.profile);
  const hasApi = manifest.backend.mode === "api-service";
  const platforms: Array<"web" | "mobile" | "api"> = [];
  if (manifest.platforms.web.enabled) platforms.push("web");
  if (manifest.platforms.mobile.enabled) platforms.push("mobile");
  if (hasApi) platforms.push("api");
  const selections = (manifest.modules as unknown as Array<string | ModuleSelection>).map((item) => typeof item === "string" ? { id: item } : item);
  const modules = resolveModules(selections, platforms);
  const appTargets: Array<[string, string]> = [];
  if (manifest.platforms.web.enabled && template.webSource) appTargets.push([template.webSource, "apps/web"]);
  if (manifest.platforms.mobile.enabled && template.mobileSource) appTargets.push([template.mobileSource, "apps/mobile"]);
  if (hasApi) {
    if (!template.apiSource) throw new Error("Template has no API source: " + template.id);
    appTargets.push([template.apiSource, "apps/api"]);
  }
  await mkdir(dirname(outputPath), { recursive: true });
  await mkdir(outputPath, { recursive: false });
  try {
    await mkdir(join(outputPath, "apps"), { recursive: true });
    await mkdir(join(outputPath, "packages"), { recursive: true });
    for (const [source, target] of appTargets) {
      const sourceRoot = join(repositoryRoot, source);
      await cp(sourceRoot, join(outputPath, target), {
        recursive: true,
        filter: (candidatePath) => shouldCopyTemplateEntry(sourceRoot, candidatePath)
      });
    }
    for (const packageName of template.sharedPackages) {
      await cp(join(repositoryRoot, "packages", packageName), join(outputPath, "packages", packageName), { recursive: true });
    }
    for (const module of modules) {
      await cp(join(repositoryRoot, module.packagePath), join(outputPath, "packages", module.packagePath), { recursive: true });
    }
    const scripts: Record<string, string> = { typecheck: "pnpm -r --if-present typecheck", test: "pnpm -r --if-present test", verify: "pnpm typecheck && pnpm test" };
    if (manifest.platforms.web.enabled) {
      scripts.lint = "pnpm --filter @template/web-saas lint";
      scripts.build = "pnpm --filter @template/web-saas build";
      scripts.e2e = "pnpm --filter @template/web-saas e2e";
      scripts.verify += " && pnpm lint && pnpm build && pnpm e2e";
    }
    if (manifest.platforms.mobile.enabled) { scripts["mobile:export"] = "pnpm --filter @template/expo-mobile exec expo export --platform android"; scripts.verify += " && pnpm mobile:export"; }
    if (hasApi) { scripts["db:migrate"] = "pnpm --filter @template/api-fastify db:migrate"; scripts.verify += " && pnpm --filter @template/api-fastify build"; }
    // Shared workspace packages extend this root config even for web-only and mobile-only products.
    await copyFile(join(repositoryRoot, "tsconfig.base.json"), join(outputPath, "tsconfig.base.json"));
    await writeFile(join(outputPath, "package.json"), JSON.stringify({ name: manifest.product.slug, version: "0.1.0", private: true, packageManager: "pnpm@10.12.1", engines: { node: ">=22.0.0" }, scripts }, null, 2) + "\n");
    await writeFile(join(outputPath, "pnpm-workspace.yaml"), "packages:\n  - apps/*\n  - packages/*\n  - packages/modules/*\n");
    await writeFile(join(outputPath, "product.json"), JSON.stringify(manifest, null, 2) + "\n");
    await writeFile(join(outputPath, "FACTORY-PROVENANCE.json"), JSON.stringify({ factory: "webapp-template", generatorVersion: "0.1.0", factoryCommit: process.env.GITHUB_SHA ?? null, manifestSha256, template: { ...manifest.template, sourceProfile: manifest.profile, sources: appTargets.map(([source, target]) => ({ source, target })) }, modules: modules.map(({ id, version, packagePath }) => ({ id, version, source: packagePath })), sharedPackages: [...template.sharedPackages], generatedAt: new Date().toISOString(), approval: { approvedBy: approval.approvedBy, decidedAt: approval.decidedAt, artifacts: approval.artifacts }, manifestPath: "product.json" }, null, 2) + "\n");
    await writeFile(join(outputPath, "AGENTS.md"), ["# Project Agent Rules", "", "Read docs/ai/TASKS.md first, then only the relevant route, domain and API contracts.", "Use strict TypeScript, validate untrusted inputs, enforce authorization server-side and add regression tests.", "Do not rewrite template foundations for product-specific features. Keep comments limited to non-obvious decisions.", "Run pnpm verify before reporting completion. Never claim a check passed unless it ran.", ""].join("\n"));
    await mkdir(join(outputPath, "docs", "ai"), { recursive: true });
    await writeFile(join(outputPath, "docs", "ai", "TASKS.md"), ["# AI Task Ledger", "", "## Current task", "Project bootstrap and first product-specific vertical slice.", "", "## Status", "Generated from the pinned template. No product-specific implementation has started.", "", "## Next action", "Read product.json, inspect the selected apps and define acceptance criteria before implementing features.", ""].join("\n"));
    await writeFile(join(outputPath, "docs", "ai", "OVERVIEW.md"), ["# Architecture Overview", "", "Product profile: " + manifest.profile, "Enabled applications: " + appTargets.map(([, target]) => target).join(", "), "Shared packages: " + template.sharedPackages.join(", "), "Selected modules: " + (modules.map((module) => module.id + "@" + module.version).join(", ") || "none"), "Backend: " + manifest.backend.framework, "Persistence: " + manifest.database.provider + " / " + manifest.database.orm, "", "Selected modules currently provide versioned integration contracts and capability metadata. They are not turnkey security or storage implementations; configure production adapters before enabling them."].join("\n") + "\n");
    await writeFile(join(outputPath, "docs/ai/ROUTES.md"), "# Route and Screen Inventory\n\nPopulate this file as routes and screens are implemented. Record access requirements and acceptance tests.\n");
    await writeFile(join(outputPath, "docs/ai/DATA-MODEL.md"), "# Data Model\n\nRecord entities, relations, tenant boundaries, authorization rules and migration ownership here.\n");
  } catch (error) { await rm(outputPath, { recursive: true, force: true }); throw error; }
  return { outputPath, slug: manifest.product.slug, profile: manifest.profile, applications: appTargets.map(([, target]) => target), modules: modules.map(({ id, version }) => ({ id, version })), sharedPackages: [...template.sharedPackages] };
}
