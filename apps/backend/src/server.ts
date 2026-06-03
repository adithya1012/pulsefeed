import Fastify from "fastify";
import cors from "@fastify/cors";

import { getConfig } from "./config.js";
import { Database } from "./db.js";
import { registerPulseVault } from "./plugins/pulsevault.js";
import { registerReserveRoute } from "./routes/reserve.js";
import { registerVideoRoutes } from "./routes/videos.js";

export async function buildApp() {
  const config = getConfig();
  const db = new Database(config.databaseUrl);

  await db.waitUntilReady();

  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: (origin, callback) => {
      if (!origin || config.corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origin not allowed"), false);
    },
    methods: ["GET", "POST", "PATCH", "HEAD", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Authorization",
      "Content-Type",
      "Tus-Resumable",
      "Upload-Length",
      "Upload-Offset",
      "Upload-Metadata"
    ],
    exposedHeaders: [
      "Location",
      "Tus-Resumable",
      "Upload-Length",
      "Upload-Offset",
      "Upload-Metadata"
    ]
  });

  app.get("/api/health", async () => ({ ok: true }));

  await registerReserveRoute(app, db);
  await registerVideoRoutes(app, db);
  await registerPulseVault(app, { config, db });

  app.setErrorHandler((error, _request, reply) => {
    app.log.error(error);

    const appError = error instanceof Error ? error : new Error("Unknown error");
    const statusCode = typeof (error as { statusCode?: unknown }).statusCode === "number"
      ? ((error as { statusCode: number }).statusCode)
      : 500;

    reply.status(statusCode).send({
      message: statusCode >= 500 ? "Internal server error." : appError.message
    });
  });

  app.addHook("onClose", async () => {
    await db.close();
  });

  return { app, config };
}

const { app, config } = await buildApp();

await app.listen({ host: config.host, port: config.port });