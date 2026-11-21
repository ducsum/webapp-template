export type ModuleId = "auth" | "rbac" | "file" | "notification" | "audit-log";
export interface ModuleDefinition { id: ModuleId; version: "0.1.0"; dependencies: readonly ModuleId[]; platforms: readonly ("web" | "mobile" | "api")[]; packagePath: string; capabilities: readonly string[] }
export const moduleRegistry: readonly ModuleDefinition[] = [
  { id: "auth", version: "0.1.0", dependencies: [], platforms: ["web", "mobile", "api"], packagePath: "modules/auth", capabilities: ["identity-contract", "session-contract", "login-ui-contract"] },
  { id: "rbac", version: "0.1.0", dependencies: ["auth"], platforms: ["web", "api"], packagePath: "modules/rbac", capabilities: ["role-contract", "permission-contract", "policy-check-contract"] },
  { id: "file", version: "0.1.0", dependencies: ["auth"], platforms: ["web", "mobile", "api"], packagePath: "modules/file", capabilities: ["upload-contract", "download-contract", "metadata-contract"] },
  { id: "notification", version: "0.1.0", dependencies: ["auth"], platforms: ["web", "mobile", "api"], packagePath: "modules/notification", capabilities: ["in-app-notification-contract", "delivery-adapter-contract"] },
  { id: "audit-log", version: "0.1.0", dependencies: ["auth"], platforms: ["web", "api"], packagePath: "modules/audit-log", capabilities: ["audit-event-contract", "actor-and-resource-contract"] }
];
export interface ModuleSelection { id: string; version?: string }
export function resolveModules(selections: readonly ModuleSelection[], enabledPlatforms: readonly ("web" | "mobile" | "api")[]) {
  const selected = new Map<string, ModuleDefinition>();
  for (const item of selections) {
    const definition = moduleRegistry.find((module) => module.id === item.id);
    if (!definition) throw new Error("Unknown module: " + item.id);
    if (item.version && item.version !== definition.version) throw new Error("Unsupported module version: " + item.id + "@" + item.version);
    if (selected.has(item.id)) throw new Error("Duplicate module: " + item.id);
    if (!definition.platforms.some((platform) => enabledPlatforms.includes(platform))) throw new Error("Module " + item.id + " is incompatible with enabled platforms.");
    selected.set(item.id, definition);
  }
  for (const module of selected.values()) for (const dependency of module.dependencies) if (!selected.has(dependency)) throw new Error("Module " + module.id + " requires module " + dependency + ".");
  return [...selected.values()].sort((a, b) => a.id.localeCompare(b.id));
}
