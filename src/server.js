import { randomUUID } from "node:crypto";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import "dotenv/config";
import fastifyCookie from "@fastify/cookie";
import fastifyStatic from "@fastify/static";
import Fastify from "fastify";
import pulseVault, {
  buildConfigureDestinationLink,
  createLocalStorage,
  createMp4Sniffer,
} from "@mieweb/pulsevault";
import QRCode from "qrcode";

import { getAdminSession, isValidAdminCredential } from "../lib/auth.js";
import { appendVideo, listVideos } from "../lib/metadata.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const publicDir = path.join(__dirname, "public");

function parseEnv(overrides = {}) {
  const env = { ...process.env, ...overrides };
  return {
    port: Number(env.PORT || 3030),
    publicBaseUrl: env.PUBLIC_BASE_URL || "http://localhost:3030",
    workspaceDir: env.WORKSPACE_DIR || "/data",
    maxUploadSize: Number(env.MAX_UPLOAD_SIZE || 5368709120),
    adminUsername: env.ADMIN_USERNAME || "admin",
    adminPassword: env.ADMIN_PASSWORD || "changeme",
    sessionSecret: env.SESSION_SECRET || "replace-with-a-long-random-string",
    dataDir: env.DATA_DIR || path.join(projectRoot, "data"),
  };
}

async function sendPage(reply, fileName) {
  const page = await readFile(path.join(publicDir, fileName), "utf8");
  return reply.type("text/html; charset=utf-8").send(page);
}

export async function buildApp({ env: envOverrides = {}, registerPulseVault = true } = {}) {
  const settings = parseEnv(envOverrides);
  const app = Fastify({ logger: true });

  await mkdir(settings.dataDir, { recursive: true });

  await app.register(fastifyCookie, {
    secret: settings.sessionSecret,
    hook: "onRequest",
  });

  await app.register(fastifyStatic, {
    root: path.join(publicDir, "assets"),
    prefix: "/assets/",
    decorateReply: false,
  });

  const storage = createLocalStorage({ workspaceDir: settings.workspaceDir });

  if (registerPulseVault) {
    await app.register(pulseVault, {
      prefix: "",
      storage,
      maxUploadSize: settings.maxUploadSize,
      allowedExtensions: [".mp4"],
      validatePayload: createMp4Sniffer(storage),
      onUploadComplete: async (_req, { videoid, size }) => {
        await appendVideo({
          workspaceRoot: app.pulseVault.workspaceRoot,
          dataDir: settings.dataDir,
          videoid,
          size,
        });
      },
      // TODO: add authorize for upload lifecycle routes.
    });
  }

  app.get("/", async (_request, reply) => sendPage(reply, "index.html"));
  app.get("/feed", async (_request, reply) => sendPage(reply, "feed.html"));
  app.get("/admin", async (_request, reply) => sendPage(reply, "admin.html"));

  app.post("/reserve", async () => ({ videoid: randomUUID() }));

  app.get("/api/pair", async () => {
    const link = buildConfigureDestinationLink({
      server: settings.publicBaseUrl,
      name: "PulseFeed",
    });

    const qrCodeDataUrl = await QRCode.toDataURL(link);
    return { link, qrCodeDataUrl };
  });

  app.get("/api/videos", async () => {
    const videos = await listVideos({
      workspaceRoot: app.pulseVault?.workspaceRoot || settings.workspaceDir,
      dataDir: settings.dataDir,
    });

    return videos.map(({ videoid, title, size, createdAt }) => ({
      videoid,
      title,
      size,
      createdAt,
      src: `/${videoid}`,
    }));
  });

  app.post("/api/admin/login", async (request, reply) => {
    const { username, password } = request.body || {};

    const valid = isValidAdminCredential({
      username,
      password,
      expectedUsername: settings.adminUsername,
      expectedPassword: settings.adminPassword,
    });

    if (!valid) {
      return reply.code(401).send({ error: "Invalid credentials" });
    }

    reply.setCookie("admin_session", username, {
      path: "/",
      signed: true,
      httpOnly: true,
      sameSite: "lax",
      secure: false,
    });

    return { ok: true };
  });

  app.post("/api/admin/logout", async (_request, reply) => {
    reply.clearCookie("admin_session", { path: "/" });
    return { ok: true };
  });

  app.get("/api/admin/summary", async (request, reply) => {
    const adminSession = getAdminSession(request);
    if (!adminSession) {
      return reply.code(401).send({ error: "Unauthorized" });
    }

    const videos = await listVideos({
      workspaceRoot: app.pulseVault?.workspaceRoot || settings.workspaceDir,
      dataDir: settings.dataDir,
    });

    const recentUploads = videos.slice(0, 10).map(({ videoid, title, size, createdAt }) => ({
      videoid,
      title,
      size,
      createdAt,
    }));

    return {
      totalVideos: videos.length,
      totalStorageBytes: videos.reduce((sum, video) => sum + Number(video.size || 0), 0),
      recentUploads,
    };
  });

  return app;
}

if (process.argv[1] === __filename) {
  const app = await buildApp();
  const env = parseEnv();
  await app.listen({ port: env.port, host: "0.0.0.0" });
}
