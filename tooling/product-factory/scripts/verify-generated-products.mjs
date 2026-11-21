import { createHash } from "node:crypto";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const repositoryRoot = process.cwd();
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const tempRoot = await mkdtemp(join(tmpdir(), "webapp-generated-acceptance-"));
const artifactRoot = process.env.FACTORY_ACCEPTANCE_ARTIFACTS
  ? resolve(process.env.FACTORY_ACCEPTANCE_ARTIFACTS)
  : join(tempRoot, "artifacts");
const results = [];

function run(args, cwd, label) {
  console.log("[generated-product] " + label);
  const result = spawnSync(pnpm, args, {
    cwd,
    env: { ...process.env, CI: "true", NEXT_TELEMETRY_DISABLED: "1" },
    stdio: "inherit",
    shell: process.platform === "win32"
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(label + " failed with exit code " + result.status);
}

try {
  const examplePath = join(repositoryRoot, "templates/web-saas/product.example.json");
  const example = JSON.parse(await readFile(examplePath, "utf8"));
  const profiles = [
    {
      name: "web",
      slug: "ci-generated-web",
      profile: "web",
      template: { id: "web-saas", version: "0.1.0" },
      platforms: { web: { enabled: true, framework: "nextjs" }, mobile: { enabled: false } },
      backend: { mode: "nextjs", framework: "nextjs" }
    },
    {
      name: "mobile",
      slug: "ci-generated-mobile",
      profile: "mobile",
      template: { id: "expo-mobile", version: "0.1.0" },
      platforms: { web: { enabled: false }, mobile: { enabled: true, framework: "expo", targets: ["android"] } },
      backend: { mode: "api-service", framework: "fastify" }
    },
    {
      name: "web-mobile",
      slug: "ci-generated-universal",
      profile: "web-mobile",
      template: { id: "universal-product", version: "0.1.0" },
      platforms: { web: { enabled: true, framework: "nextjs" }, mobile: { enabled: true, framework: "expo", targets: ["android"] } },
      backend: { mode: "api-service", framework: "fastify" }
    }
  ];

  await mkdir(artifactRoot, { recursive: true });
  for (const profile of profiles) {
    const manifest = {
      ...example,
      product: { ...example.product, name: "CI Generated " + profile.name, slug: profile.slug },
      profile: profile.profile,
      template: profile.template,
      platforms: profile.platforms,
      backend: profile.backend
    };
    const manifestPath = join(tempRoot, profile.name + ".product.json");
    const specificationPath = join(tempRoot, profile.name + ".product-spec.json");
    const implementationPlanPath = join(tempRoot, profile.name + ".implementation-plan.json");
    const approvalPath = join(tempRoot, profile.name + ".approval.json");
    const outputPath = join(tempRoot, profile.name + "-product");
    await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "");
    const productName = manifest.product.name;
    await writeFile(specificationPath, JSON.stringify({ productName }, null, 2) + "");
    await writeFile(implementationPlanPath, JSON.stringify({ productName }, null, 2) + "");
    const digest = async (path) => createHash("sha256").update(await readFile(path)).digest("hex");
    await writeFile(approvalPath, JSON.stringify({
      schemaVersion: 1,
      decision: "approved",
      approvedBy: "CI generated-product acceptance fixture",
      decidedAt: new Date().toISOString(),
      productName,
      artifacts: {
        specificationSha256: await digest(specificationPath),
        manifestSha256: await digest(manifestPath),
        implementationPlanSha256: await digest(implementationPlanPath)
      }
    }, null, 2) + "");

    const startedAt = Date.now();
    run(["--filter", "@template/product-factory", "exec", "tsx", "src/cli.ts", "create",
      "--spec", specificationPath, "--manifest", manifestPath, "--plan", implementationPlanPath,
      "--approval", approvalPath, "--out", outputPath], repositoryRoot, profile.name + ": approved scaffold");

    // Generate a product-specific lockfile once, then prove it is reproducible.
    run(["install", "--lockfile-only"], outputPath, profile.name + ": resolve and write pnpm-lock.yaml");
    await readFile(join(outputPath, "pnpm-lock.yaml"), "utf8");
    run(["install", "--frozen-lockfile"], outputPath, profile.name + ": frozen dependency installation");
    if (profile.backend.mode === "api-service") {
      run(["--filter", "@template/api-fastify", "db:migrate"], outputPath, profile.name + ": PostgreSQL migrations");
    }
    run(["verify"], outputPath, profile.name + ": generated product verification");

    results.push({
      profile: profile.name,
      template: profile.template,
      status: "passed",
      lockfile: "generated-and-frozen",
      durationMs: Date.now() - startedAt
    });
    await writeFile(join(artifactRoot, profile.name + ".json"), JSON.stringify(results.at(-1), null, 2) + "");
  }

  const summary = {
    schemaVersion: 1,
    status: "passed",
    generatedAt: new Date().toISOString(),
    commit: process.env.GITHUB_SHA ?? null,
    profiles: results
  };
  await writeFile(join(artifactRoot, "summary.json"), JSON.stringify(summary, null, 2) + "");
  console.log("All generated product profiles passed.");
} catch (error) {
  const summary = {
    schemaVersion: 1,
    status: "failed",
    generatedAt: new Date().toISOString(),
    commit: process.env.GITHUB_SHA ?? null,
    profiles: results,
    error: error instanceof Error ? error.message : String(error)
  };
  await mkdir(artifactRoot, { recursive: true });
  await writeFile(join(artifactRoot, "summary.json"), JSON.stringify(summary, null, 2) + "");
  throw error;
} finally {
  await rm(tempRoot, { recursive: true, force: true });
}
