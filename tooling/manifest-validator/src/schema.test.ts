import { describe, expect, it } from "vitest";
import { productManifestSchema } from "./schema.js";

const webManifest = {
  manifestVersion: 2,
  product: {
    name: "Workspace Starter",
    slug: "workspace-starter",
    description: "Example web product",
  },
  profile: "web",
  platforms: {
    web: { enabled: true, framework: "nextjs" },
    mobile: { enabled: false },
  },
  template: { id: "web-saas", version: "0.1.0" },
  modules: [],
  backend: { mode: "nextjs", framework: "nextjs" },
  database: { provider: "postgresql", orm: "drizzle" },
  deployment: { visibility: "public", target: "cloud" },
} as const;

describe("Product Manifest v2 schema", () => {
  it("accepts a valid web manifest", () => {
    expect(productManifestSchema.safeParse(webManifest).success).toBe(true);
  });

  it("accepts a valid native mobile manifest with an API service", () => {
    const manifest = {
      ...webManifest,
      product: { ...webManifest.product, slug: "field-companion" },
      profile: "mobile",
      platforms: {
        web: { enabled: false },
        mobile: {
          enabled: true,
          framework: "expo",
          targets: ["ios", "android"],
        },
      },
      template: { id: "expo-mobile", version: "0.1.0" },
      backend: { mode: "api-service", framework: "fastify" },
    };

    expect(productManifestSchema.safeParse(manifest).success).toBe(true);
  });

  it("accepts a web-mobile manifest with separate clients and a shared API", () => {
    const manifest = {
      ...webManifest,
      profile: "web-mobile",
      platforms: {
        web: { enabled: true, framework: "nextjs" },
        mobile: { enabled: true, framework: "expo", targets: ["ios", "android"] },
      },
      template: { id: "universal-product", version: "1.0.0" },
      backend: { mode: "api-service", framework: "fastify" },
    };

    expect(productManifestSchema.safeParse(manifest).success).toBe(true);
  });

  it("rejects a profile that does not match enabled platforms", () => {
    const result = productManifestSchema.safeParse({
      ...webManifest,
      profile: "mobile",
    });

    expect(result.success).toBe(false);
  });

  it("rejects a mobile app without a stable API service", () => {
    const result = productManifestSchema.safeParse({
      ...webManifest,
      profile: "mobile",
      platforms: {
        web: { enabled: false },
        mobile: {
          enabled: true,
          framework: "expo",
          targets: ["android"],
        },
      },
    });

    expect(result.success).toBe(false);
  });

  it("rejects floating template versions", () => {
    const result = productManifestSchema.safeParse({
      ...webManifest,
      template: { id: "web-saas", version: "latest" },
    });

    expect(result.success).toBe(false);
  });

  it("rejects duplicate module IDs", () => {
    const result = productManifestSchema.safeParse({
      ...webManifest,
      modules: [
        { id: "authentication", version: "1.0.0" },
        { id: "authentication", version: "1.1.0" },
      ],
    });

    expect(result.success).toBe(false);
  });

  it("rejects unknown fields such as secret values", () => {
    const result = productManifestSchema.safeParse({
      ...webManifest,
      secrets: { DATABASE_URL: "postgres://example" },
    });

    expect(result.success).toBe(false);
  });

  it("requires internal products to select private deployment", () => {
    const result = productManifestSchema.safeParse({
      ...webManifest,
      deployment: { visibility: "internal", target: "cloud" },
    });

    expect(result.success).toBe(false);
  });

  it("rejects duplicate mobile targets", () => {
    const result = productManifestSchema.safeParse({
      ...webManifest,
      profile: "mobile",
      platforms: {
        web: { enabled: false },
        mobile: {
          enabled: true,
          framework: "expo",
          targets: ["android", "android"],
        },
      },
      backend: { mode: "api-service", framework: "fastify" },
    });

    expect(result.success).toBe(false);
  });
});
