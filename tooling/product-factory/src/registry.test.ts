import { describe, expect, it } from "vitest";
import { resolveTemplate, templateRegistry } from "./registry.js";

describe("template registry", () => {
  it("contains version-pinned web, mobile and combined templates", () => {
    expect(templateRegistry.map((item) => item.id)).toEqual(["web-saas", "expo-mobile", "universal-product"]);
    expect(resolveTemplate("universal-product", "0.1.0", "web-mobile").id).toBe("universal-product");
  });
  it("rejects floating and unknown versions", () => {
    expect(() => resolveTemplate("web-saas", "latest", "web")).toThrow();
    expect(() => resolveTemplate("unknown", "0.1.0", "web")).toThrow();
  });
  it("rejects unsupported profile combinations", () => {
    expect(() => resolveTemplate("expo-mobile", "0.1.0", "web")).toThrow();
  });
});
