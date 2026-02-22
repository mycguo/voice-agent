import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  APP_BASE_URL: z.string().url().optional(),
  LOG_LEVEL: z.string().default("info"),
  VAPI_ASSISTANT_ID: z.string().optional(),
  VAPI_WEBHOOK_SECRET: z.string().optional(),
  VAPI_WEBHOOK_BEARER_TOKEN: z.string().optional(),
  VAPI_MODEL_PROVIDER: z.string().default("openai"),
  VAPI_MODEL_NAME: z.string().default("gpt-4o-mini"),
  COMPANY_NAME: z.string().default("Your Company"),
  DEFAULT_SUPPORT_EMAIL: z.string().default("support@example.com"),
  DEFAULT_SALES_EMAIL: z.string().default("sales@example.com"),
  DEFAULT_BUSINESS_HOURS: z
    .string()
    .default("Monday through Friday, 9 AM to 5 PM Pacific")
});

export const config = EnvSchema.parse(process.env);
