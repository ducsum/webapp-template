import {
  productManifestSchema,
  type ProductManifest,
} from "./schema.js";

export type ManifestValidationResult =
  | { success: true; data: ProductManifest }
  | {
      success: false;
      errors: Array<{ path: string; message: string }>;
    };

export function validateProductManifest(
  input: unknown,
): ManifestValidationResult {
  const result = productManifestSchema.safeParse(input);

  if (result.success) {
    return { success: true, data: result.data };
  }

  return {
    success: false,
    errors: result.error.issues.map((issue) => ({
      path: issue.path.length > 0 ? issue.path.join(".") : "(root)",
      message: issue.message,
    })),
  };
}
