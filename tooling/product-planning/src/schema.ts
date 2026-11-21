import { z } from "zod";
const text = z.string().trim().min(1).max(2000);
const namedItem = z.object({ name: z.string().trim().min(1).max(100), description: text }).strict();

export const featureMapSchema = z.object({
  schemaVersion: z.literal(1),
  domains: z.array(z.object({
    id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/),
    name: z.string().trim().min(1).max(100),
    description: text,
    capabilities: z.array(z.object({
      id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/),
      name: z.string().trim().min(1).max(100),
      description: text,
      featureIds: z.array(z.string().regex(/^[a-z0-9-]+$/)).min(1).max(40),
      dependsOn: z.array(z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/)).max(20)
    }).strict()).min(1).max(20)
  }).strict()).min(1).max(12)
}).strict();
export type FeatureMap = z.infer<typeof featureMapSchema>;

export const productSpecificationSchema = z.object({
  schemaVersion: z.literal(1), productName: z.string().trim().min(1).max(80), executiveSummary: text, problemStatement: text,
  targetUsers: z.array(namedItem).min(1).max(12),
  features: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]+$/), name: z.string().min(1).max(100), description: text, priority: z.enum(["must-have", "should-have", "could-have"]), rationale: text }).strict()).min(1).max(40),
  // Optional for reading older v1 specifications; newly generated plans require a validated Feature Map.
  featureMap: featureMapSchema.optional(),
  workflows: z.array(z.object({ name: z.string().min(1).max(100), actor: z.string().min(1).max(100), steps: z.array(text).min(1).max(20), outcome: text }).strict()).max(20),
  dataEntities: z.array(z.object({ name: z.string().min(1).max(100), purpose: text, fields: z.array(z.string().min(1).max(100)).max(30) }).strict()).max(30),
  nonFunctionalRequirements: z.array(text).max(30), acceptanceCriteria: z.array(text).min(1).max(50), assumptions: z.array(text).max(30), openQuestions: z.array(text).max(30), manifest: z.unknown()
}).strict();
export type ProductSpecification = z.infer<typeof productSpecificationSchema>;
