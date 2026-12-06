import { randomBytes } from "node:crypto";
import { z } from "zod";

const environmentSchema = z
  .object({
    BLOG_NAME: z.string().min(1).default("Muro de piezas"),
    BLOG_TAGLINE: z.string().default("Experiencias, pieza a pieza"),
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    DATA_STORE: z.enum(["memory", "postgres"]).default("memory"),
    DATABASE_URL: z.string().optional(),
    MEDIA_STORAGE: z.enum(["local", "s3"]).default("local"),
    LOCAL_MEDIA_DIRECTORY: z.string().default(".local-media"),
    MEDIA_STORAGE_ALLOWANCE_GB: z.coerce.number().positive().default(10),
    S3_ENDPOINT: z.string().optional(),
    S3_REGION: z.string().default("auto"),
    S3_BUCKET: z.string().optional(),
    S3_ACCESS_KEY_ID: z.string().optional(),
    S3_SECRET_ACCESS_KEY: z.string().optional(),
    SESSION_SECRET: z.string().min(32).optional(),
    SETUP_TOKEN: z.string().min(12).optional(),
    READER_SESSION_DAYS: z.coerce.number().int().positive().default(30),
    AUTHOR_SESSION_DAYS: z.coerce.number().int().positive().default(7),
  })
  .superRefine((environment, context) => {
    if (environment.DATA_STORE === "postgres" && !environment.DATABASE_URL) {
      context.addIssue({ code: "custom", path: ["DATABASE_URL"], message: "required when DATA_STORE=postgres" });
    }
    if (environment.MEDIA_STORAGE === "s3") {
      for (const key of ["S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY_ID", "S3_SECRET_ACCESS_KEY"] as const) {
        if (!environment[key]) {
          context.addIssue({ code: "custom", path: [key], message: "required when MEDIA_STORAGE=s3" });
        }
      }
    }
    if (environment.NODE_ENV === "production" && !environment.SESSION_SECRET) {
      context.addIssue({ code: "custom", path: ["SESSION_SECRET"], message: "required in production" });
    }
  });

export type Environment = z.infer<typeof environmentSchema>;

export interface Settings {
  environment: Environment;
  sessionSecret: string;
  isProduction: boolean;
}

export const readSettings = (variables: NodeJS.ProcessEnv = process.env): Settings => {
  const environment = environmentSchema.parse(variables);
  return {
    environment,
    sessionSecret: environment.SESSION_SECRET ?? randomBytes(32).toString("base64url"),
    isProduction: environment.NODE_ENV === "production",
  };
};
