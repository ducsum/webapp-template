export interface TemplateDefinition {
  id: string;
  version: string;
  profiles: readonly ("web" | "mobile" | "web-mobile")[];
  webSource?: string;
  mobileSource?: string;
}

export const templateRegistry: readonly TemplateDefinition[] = [
  { id: "web-saas", version: "0.1.0", profiles: ["web"], webSource: "templates/web-saas" },
  { id: "expo-mobile", version: "0.1.0", profiles: ["mobile"], mobileSource: "templates/expo-mobile" },
  { id: "universal-product", version: "0.1.0", profiles: ["web-mobile"], webSource: "templates/web-saas", mobileSource: "templates/expo-mobile" }
];

export const sharedPackages = ["api-client", "contracts", "design-tokens", "domain"] as const;

export function resolveTemplate(id: string, version: string, profile: string) {
  const template = templateRegistry.find((item) => item.id === id && item.version === version);
  if (!template) throw new Error("Unknown template or unsupported version: " + id + "@" + version);
  if (!template.profiles.includes(profile as (typeof template.profiles)[number])) {
    throw new Error("Template " + id + " does not support profile " + profile);
  }
  return template;
}
