import type { FastifyInstance } from "fastify";

import type { Database } from "../db.js";

export async function registerVideoRoutes(app: FastifyInstance, db: Database): Promise<void> {
  app.get("/api/videos", async (_request, reply) => {
    const videos = await db.listReadyVideos();

    return reply.send({ videos });
  });

  app.get<{ Params: { videoid: string } }>("/api/videos/:videoid", async (request, reply) => {
    const video = await db.getReadyVideo(request.params.videoid);

    if (!video) {
      return reply.code(404).send({ message: "Video not found." });
    }

    return reply.send({ video });
  });
}