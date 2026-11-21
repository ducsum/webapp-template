import { validateProductManifest } from "@template/manifest-validator";
import type { ProductManifest } from "@template/manifest-validator/schema";
import { resolveTemplate } from "@template/product-factory/registry";
import { resolveModules } from "@template/module-factory";
import { productSpecificationSchema, type ProductSpecification } from "./schema.js";

export interface PlanningProvider { generate(request: string): Promise<string> }
export interface ProductPlan { specification: Omit<ProductSpecification, "manifest">; manifest: ProductManifest }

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
  return { specification, manifest };
}
