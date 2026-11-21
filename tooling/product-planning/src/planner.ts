import { validateProductManifest } from "@template/manifest-validator";
import type { ProductManifest } from "@template/manifest-validator/schema";
import { productSpecificationSchema, type ProductSpecification } from "./schema.js";
export interface PlanningProvider { generate(request: string): Promise<string> }
export interface ProductPlan { specification: Omit<ProductSpecification, "manifest">; manifest: ProductManifest }
export async function createProductPlan(request: string, provider: PlanningProvider): Promise<ProductPlan> {
  const normalized = request.trim();
  if (normalized.length < 20) throw new Error("Product request must contain at least 20 characters.");
  if (normalized.length > 12000) throw new Error("Product request exceeds the 12000-character limit.");
  const raw = await provider.generate(normalized); let decoded: unknown;
  try { decoded = JSON.parse(raw) as unknown; } catch { throw new Error("Planning model returned invalid JSON."); }
  const parsed = productSpecificationSchema.safeParse(decoded);
  if (!parsed.success) throw new Error("Product Specification is invalid: " + parsed.error.issues.map((i) => i.path.join(".") + ": " + i.message).join("; "));
  const result = validateProductManifest(parsed.data.manifest);
  if (!result.success) throw new Error("Generated Product Manifest v2 is invalid: " + result.errors.map((i) => i.path + ": " + i.message).join("; "));
  if (result.data.product.name !== parsed.data.productName) throw new Error("Product Specification productName must match manifest.product.name.");
  const { manifest: _manifest, ...specification } = parsed.data;
  return { specification, manifest: result.data };
}
