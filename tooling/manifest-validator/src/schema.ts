import { z } from "zod";

const semanticVersion = z
  .string()
  .regex(
    /^(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-[0-9A-Za-z.-]+)?(?:\\+[0-9A-Za-z.-]+)?$/,
    "Expected an exact semantic version (for example 1.2.3).",
  );

const slug = z
  .string()
  .min(2)
  .max(63)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and single hyphens only.",
  );

const webPlatformSchema = z.discriminatedUnion("enabled", [
  z
    .object({
      enabled: z.literal(true),
      framework: z.literal("nextjs"),
    })
    .strict(),
  z
    .object({
      enabled: z.literal(false),
    })
    .strict(),
]);

const mobilePlatformSchema = z.discriminatedUnion("enabled", [
  z
    .object({
      enabled: z.literal(true),
      framework: z.literal("expo"),
      targets: z.array(z.enum(["ios", "android"])).min(1).max(2),
    })
    .strict()
    .superRefine((platform, context) => {
      if (new Set(platform.targets).size !== platform.targets.length) {
        context.addIssue({
          code: "custom",
          path: ["targets"],
          message: "Mobile targets must not contain duplicates.",
        });
      }
    }),
  z
    .object({
      enabled: z.literal(false),
    })
    .strict(),
]);

const moduleSchema = z
  .object({
    id: slug,
    version: semanticVersion,
  })
  .strict();

export const productManifestSchema = z
  .object({
    manifestVersion: z.literal(2),
    product: z
      .object({
        name: z.string().trim().min(1).max(80),
        slug,
        description: z.string().trim().min(1).max(300),
      })
      .strict(),
    profile: z.enum(["web", "mobile", "web-mobile"]),
    platforms: z
      .object({
        web: webPlatformSchema,
        mobile: mobilePlatformSchema,
      })
      .strict(),
    template: z
      .object({
        id: slug,
        version: semanticVersion,
      })
      .strict(),
    modules: z.array(moduleSchema).default([]),
    backend: z
      .object({
        mode: z.enum(["nextjs", "api-service", "none"]),
        framework: z.enum(["nextjs", "fastify", "none"]),
      })
      .strict(),
    database: z
      .object({
        provider: z.enum(["postgresql", "none"]),
        orm: z.enum(["drizzle", "none"]),
      })
      .strict(),
    deployment: z
      .object({
        visibility: z.enum(["public", "internal"]).default("public"),
        target: z.enum(["cloud", "private"]).default("cloud"),
        web: z.string().min(1).optional(),
        api: z.string().min(1).optional(),
        database: z.string().min(1).optional(),
        mobile: z.string().min(1).optional(),
      })
      .strict(),
  })
  .strict()
  .superRefine((manifest, context) => {
    const webEnabled = manifest.platforms.web.enabled;
    const mobileEnabled = manifest.platforms.mobile.enabled;

    const expectedProfile =
      webEnabled && mobileEnabled
        ? "web-mobile"
        : webEnabled
          ? "web"
          : mobileEnabled
            ? "mobile"
            : null;

    if (expectedProfile === null) {
      context.addIssue({
        code: "custom",
        path: ["platforms"],
        message: "At least one platform must be enabled.",
      });
    } else if (manifest.profile !== expectedProfile) {
      context.addIssue({
        code: "custom",
        path: ["profile"],
        message: `Profile must be "${expectedProfile}" for the enabled platforms.`,
      });
    }

    const expectedFramework = {
      nextjs: "nextjs",
      "api-service": "fastify",
      none: "none",
    } as const;

    if (manifest.backend.framework !== expectedFramework[manifest.backend.mode]) {
      context.addIssue({
        code: "custom",
        path: ["backend", "framework"],
        message: "Backend framework must match the selected backend mode.",
      });
    }

    if (mobileEnabled && manifest.backend.mode !== "api-service") {
      context.addIssue({
        code: "custom",
        path: ["backend", "mode"],
        message: "Mobile products require a stable API service backend.",
      });
    }

    if (
      (manifest.database.provider === "none") !==
      (manifest.database.orm === "none")
    ) {
      context.addIssue({
        code: "custom",
        path: ["database"],
        message: 'Use "postgresql" with "drizzle", or "none" with "none".',
      });
    }

    if (
      manifest.deployment.visibility === "internal" &&
      manifest.deployment.target !== "private"
    ) {
      context.addIssue({
        code: "custom",
        path: ["deployment", "target"],
        message: 'Internal products must use the "private" deployment target.',
      });
    }

    const moduleIds = manifest.modules.map((item) => item.id);
    if (new Set(moduleIds).size !== moduleIds.length) {
      context.addIssue({
        code: "custom",
        path: ["modules"],
        message: "Module IDs must be unique.",
      });
    }
  });

export type ProductManifest = z.infer<typeof productManifestSchema>;
