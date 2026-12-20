const { z } = require('zod');

const envSchema = z.object({
  PORT: z
    .string()
    .regex(/^\d+$/, 'PORT must be a number')
    .refine((v) => Number(v) > 0, 'PORT must be a positive integer').default('3000'),
  MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
  JWT_SECRET: z.string().min(1, 'JWT_SECRET is required'),
  JWT_EXPIRES_IN: z.string().min(1, 'JWT_EXPIRES_IN is required'),
  CLIENT_ORIGIN: z.string().min(1, 'CLIENT_ORIGIN is required'),
});

function validateEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = REQUIRED_VARS.filter((v) => !process.env[v]);
    if (missing.length > 0) {
      throw new Error(`Missing required environment variable(s): ${missing.join(', ')}`);
    }
    throw new Error(`Environment validation failed: ${parsed.error.message}`);
  }
  return parsed.data;
}

const REQUIRED_VARS = ['PORT', 'MONGO_URI', 'JWT_SECRET', 'JWT_EXPIRES_IN', 'CLIENT_ORIGIN'];

module.exports = { envSchema, validateEnv, REQUIRED_VARS };
