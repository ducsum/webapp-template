export type ProductProfile = "web" | "mobile" | "web-mobile";

export interface TemplateDefinition {
  id: string;
  version: string;
  profiles: readonly ProductProfile[];
  webSource?: string;
  mobileSource?: string;
  apiSource: string;
  sharedPackages: readonly string[];
}

export const templateRegistry: readonly TemplateDefinition[] = [
  {
    id: "web-saas", version: "0.1.0", profiles: ["web"],
    webSource: "templates/web-saas", apiSource: "templates/api-fastify",
    sharedPackages: ["api-client", "contracts", "design-tokens", "domain"]
  },
  {
    id: "expo-mobile", version: "0.1.0", profiles: ["mobile"],
    mobileSource: "templates/expo-mobile", apiSource: "templates/api-fastify",
    sharedPackages: ["api-client", "contracts", "domain"]
  },
  {
    id: "universal-product", version: "0.1.0", profiles: ["web-mobile"],
    webSource: "templates/web-saas", mobileSource: "templates/expo-mobile",
    apiSource: "templates/api-fastify",
    sharedPackages: ["api-client", "contracts", "design-tokens", "domain"]
  }
];

export const sharedPackages = ["api-client", "contracts", "design-tokens", "domain"] as const;

export function resolveTemplate(id: string, version: string, profile: string) {
  const template = templateRegistry.find((item) => item.id === id && item.version === version);
  if (!template) throw new Error("Unknown template or unsupported version: " + id + "@" + version);
  if (!template.profiles.includes(profile as ProductProfile)) {
    throw new Error("Template " + id + " does not support profile " + profile);
  }
  return template;
}

export function validateTemplateCatalog() {
  const ids = new Set<string>();
  for (const template of templateRegistry) {
    if (ids.has(template.id + "@" + template.version)) {
      throw new Error("Duplicate template catalog entry: " + template.id + "@" + template.version);
    }
    ids.add(template.id + "@" + template.version);
    if (!/^\\d+\\.\\d+\\.\\d+$/.test(template.version)) {
      throw new Error("Template catalog versions must be exact: " + template.id);
    }
    if (!template.apiSource || template.sharedPackages.length === 0) {
      throw new Error("Template catalog entry is incomplete: " + template.id);
    }
    if (template.profiles.includes("web") && !template.webSource) {
      throw new Error("Template catalog entry is missing its web source: " + template.id);
    }
    if (template.profiles.includes("mobile") && !template.mobileSource) {
      throw new Error("Template catalog entry is missing its mobile source: " + template.id);
    }
  }
  return true;
}
