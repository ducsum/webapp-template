import { validateProductManifest } from "@template/manifest-validator";
import type { ProductManifest } from "@template/manifest-validator/schema";
import { resolveTemplate } from "@template/product-factory/registry";
import { resolveModules } from "@template/module-factory";
import { featureMapSchema, productSpecificationSchema, type ProductSpecification } from "./schema.js";

export interface PlanningProvider { generate(request: string): Promise<string> }
export interface ProductPlan { specification: Omit<ProductSpecification, "manifest"> & { featureMap: NonNullable<ProductSpecification["featureMap"]> }; manifest: ProductManifest }

function validateFeatureMap(specification: ProductSpecification): NonNullable<ProductSpecification["featureMap"]> {
  if (!specification.featureMap) throw new Error("Product Specification must include a Feature Map.");
  const parsed = featureMapSchema.safeParse(specification.featureMap);
  if (!parsed.success) throw new Error("Feature Map is invalid: " + parsed.error.issues.map((issue) => issue.path.join(".") + ": " + issue.message).join("; "));

  const featureIds = new Set(specification.features.map((feature) => feature.id));
  if (featureIds.size !== specification.features.length) throw new Error("Product Specification contains duplicate feature IDs.");
  const domainIds = new Set<string>();
  const capabilityIds = new Set<string>();
  const featureMembership = new Map<string, number>();
  const dependencies = new Map<string, string[]>();
  for (const domain of parsed.data.domains) {
    if (domainIds.has(domain.id)) throw new Error("Feature Map contains duplicate domain ID " + domain.id + ".");
    domainIds.add(domain.id);
    for (const capability of domain.capabilities) {
      if (capabilityIds.has(capability.id)) throw new Error("Feature Map contains duplicate capability ID " + capability.id + ".");
      capabilityIds.add(capability.id);
      dependencies.set(capability.id, capability.dependsOn);
      for (const featureId of capability.featureIds) {
        if (!featureIds.has(featureId)) throw new Error("Feature Map capability " + capability.id + " references unknown feature " + featureId + ".");
        featureMembership.set(featureId, (featureMembership.get(featureId) ?? 0) + 1);
      }
    }
  }
  for (const feature of specification.features) {
    const count = featureMembership.get(feature.id) ?? 0;
    if (count !== 1) throw new Error("Product feature " + feature.id + " must belong to exactly one Feature Map capability (found " + count + ").");
  }
  for (const [capabilityId, refs] of dependencies) {
    if (new Set(refs).size !== refs.length) throw new Error("Feature Map capability " + capabilityId + " contains duplicate dependencies.");
    for (const dependency of refs) {
      if (!capabilityIds.has(dependency)) throw new Error("Feature Map capability " + capabilityId + " depends on unknown capability " + dependency + ".");
      if (dependency === capabilityId) throw new Error("Feature Map capability " + capabilityId + " cannot depend on itself.");
    }
  }
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const visit = (id: string) => {
    if (visiting.has(id)) throw new Error("Feature Map capability dependencies contain a cycle at " + id + ".");
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dependency of dependencies.get(id) ?? []) visit(dependency);
    visiting.delete(id);
    visited.add(id);
  };
  for (const id of capabilityIds) visit(id);
  return parsed.data;
}

export async function createProductPlan(request: string, provider: PlanningProvider): Promise<ProductPlan> {
  const normalized = request.trim();
  if (normalized.length < 20) throw new Error("Product request must contain at least 20 characters.");
  if (normalized.length > 12000) throw new Error("Product request exceeds the 12000-character limit.");

  const raw = await provider.generate(normalized);
  let decoded: unknown;
  try { decoded = JSON.parse(raw) as unknown; }
  catch { throw new Error("Planning model returned invalid JSON."); }

  const parsed = productSpecificationSchema.safeParse(decoded);
  if (!parsed.success) throw new Error("Product Specification is invalid: " + parsed.error.issues.map((i) => i.path.join(".") + ": " + i.message).join("; "));
  const featureMap = validateFeatureMap(parsed.data);

  const result = validateProductManifest(parsed.data.manifest);
  if (!result.success) throw new Error("Generated Product Manifest v2 is invalid: " + result.errors.map((i) => i.path + ": " + i.message).join("; "));
  const manifest = result.data;
  if (manifest.product.name !== parsed.data.productName) throw new Error("Product Specification productName must match manifest.product.name.");

  // Reuse the exact registries used by Product Factory; schema validation alone
  // cannot establish that a template/module ID and version are actually supported.
  try {
    resolveTemplate(manifest.template.id, manifest.template.version, manifest.profile);
    const platforms: Array<"web" | "mobile" | "api"> = [];
    if (manifest.platforms.web.enabled) platforms.push("web");
    if (manifest.platforms.mobile.enabled) platforms.push("mobile");
    if (manifest.backend.mode === "api-service") platforms.push("api");
    resolveModules(manifest.modules, platforms);
  } catch (error) {
    throw new Error("Generated Product Manifest is not supported by the current factory catalog: " + (error instanceof Error ? error.message : String(error)));
  }

  const { manifest: _manifest, ...specification } = parsed.data;
  return { specification: { ...specification, featureMap }, manifest };
}
