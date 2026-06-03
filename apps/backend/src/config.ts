import { existsSync } from "node:fs";
import { resolve } from "node:path";

import dotenv from "dotenv";

const ENV_CANDIDATES = [
  resolve(process.cwd(), ".env"),
  resolve(process.cwd(), "../../.env")
];

for (const candidate of ENV_CANDIDATES) {
  if (existsSync(candidate)) {
    dotenv.config({ path: candidate, override: false });
  }
}

function requireEnv(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function parseNumber(name: string, fallback: number): number {
  const rawValue = process.env[name];

  if (!rawValue) {
    return fallback;
  }

  const parsed = Number(rawValue);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`Environment variable ${name} must be a positive number.`);
  }

  return parsed;
}

function parseCorsOrigins(): string[] {
  const rawOrigins = process.env.BACKEND_CORS_ORIGINS ?? "http://localhost:3000,http://localhost:4000";

  return rawOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export type AppConfig = {
  host: string;
  port: number;
  databaseUrl: string;
  uploadDir: string;
  maxUploadSizeBytes: number;
  backendPublicUrl: string;
  corsOrigins: string[];
};

export function getConfig(): AppConfig {
  return {
    host: requireEnv("BACKEND_HOST", "0.0.0.0"),
    port: parseNumber("BACKEND_PORT", 4000),
    databaseUrl: requireEnv("DATABASE_URL", "postgresql://pulsefeed:pulsefeed@localhost:5432/pulsefeed"),
    uploadDir: requireEnv("UPLOAD_DIR", resolve(process.cwd(), "../../data/uploads")),
    maxUploadSizeBytes: parseNumber("MAX_UPLOAD_SIZE_BYTES", 1024 * 1024 * 1024),
    backendPublicUrl: requireEnv("BACKEND_PUBLIC_URL", "http://localhost:4000"),
    corsOrigins: parseCorsOrigins()
  };
}