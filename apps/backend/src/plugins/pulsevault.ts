import { readFile } from "node:fs/promises";
import { join } from "node:path";

import pulseVault, { createLocalStorage, createMp4Sniffer, type LocalStorage } from "@mieweb/pulsevault";
import type { FastifyInstance } from "fastify";

import type { AppConfig } from "../config.js";
import type { Database } from "../db.js";

type UploadSidecar = {
  filename?: string;
};

async function readOriginalFilename(storage: LocalStorage, videoid: string): Promise<string | null> {
  const sidecarPath = join(storage.workspaceRoot, videoid, ".pulsevault.json");

  try {
    const content = await readFile(sidecarPath, "utf8");
    const parsed = JSON.parse(content) as UploadSidecar;

    return parsed.filename ?? null;
  } catch {
    return null;
  }
}

export async function registerPulseVault(app: FastifyInstance, input: {
  config: AppConfig;
  db: Database;
}): Promise<LocalStorage> {
  const storage = createLocalStorage({ workspaceDir: input.config.uploadDir });

  await app.register(pulseVault, {
    prefix: "",
    storage,
    maxUploadSize: input.config.maxUploadSizeBytes,
    allowedExtensions: [".mp4", ".mov", ".m4v"],
    validatePayload: createMp4Sniffer(storage),
    onUploadComplete: async (_request, ctx) => {
      const originalFilename = await readOriginalFilename(storage, ctx.videoid);

      await input.db.markVideoReady({
        videoid: ctx.videoid,
        originalFilename,
        sizeBytes: ctx.size
      });
    },
    cache: {
      cacheControl: true,
      immutable: false,
      maxAge: 0
    }
  });

  return storage;
}