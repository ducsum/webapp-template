import { describe, expect, it } from "vitest";
import { resolveModules } from "./index.js";
describe("module factory", () => {
  it("resolves dependency-safe modules", () => expect(resolveModules([{ id: "auth" }, { id: "rbac" }], ["web", "api"]).map((item) => item.id)).toEqual(["auth", "rbac"]));
  it("rejects missing dependencies and unknown modules", () => {
    expect(() => resolveModules([{ id: "rbac" }], ["web", "api"])).toThrow(/requires module auth/);
    expect(() => resolveModules([{ id: "billing" }], ["web"])).toThrow(/Unknown module/);
  });
  it("rejects platform mismatch, duplicate IDs and version drift", () => {
    expect(() => resolveModules([{ id: "audit-log" }], ["mobile"])).toThrow(/incompatible/);
    expect(() => resolveModules([{ id: "auth" }, { id: "auth" }], ["api"])).toThrow(/Duplicate/);
    expect(() => resolveModules([{ id: "auth", version: "9.0.0" }], ["api"])).toThrow(/Unsupported module version/);
  });
});
