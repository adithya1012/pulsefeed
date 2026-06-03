import { randomUUID } from "node:crypto";

import type { FastifyInstance } from "fastify";

import type { Database } from "../db.js";

export async function registerReserveRoute(app: FastifyInstance, db: Database): Promise<void> {
  app.post("/reserve", async (_request, reply) => {
    const videoid = randomUUID();

    await db.reserveVideo(videoid);

    return reply.send({ videoid });
  });
}