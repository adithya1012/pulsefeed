import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";

import { buildApp } from "../src/server.js";

test("admin summary requires signed session and succeeds after login", async (t) => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "pulsefeed-admin-"));
  const workspaceDir = path.join(tempRoot, "workspace");
  const dataDir = path.join(tempRoot, "data");

  const videoid = "11111111-1111-4111-8111-111111111111";
  await mkdir(path.join(workspaceDir, videoid, "video"), { recursive: true });
  await writeFile(
    path.join(workspaceDir, videoid, ".pulsevault.json"),
    JSON.stringify({ version: 1, ext: ".mp4", filename: "sample.mp4", status: "ready" }),
    "utf8"
  );
  await writeFile(path.join(workspaceDir, videoid, "video", `${videoid}.mp4`), "video-bytes", "utf8");

  await mkdir(dataDir, { recursive: true });
  await writeFile(
    path.join(dataDir, "videos.json"),
    JSON.stringify([{ videoid, title: "sample.mp4", ext: ".mp4", size: 11, createdAt: Date.now() }]),
    "utf8"
  );

  const app = await buildApp({
    registerPulseVault: false,
    env: {
      WORKSPACE_DIR: workspaceDir,
      DATA_DIR: dataDir,
      ADMIN_USERNAME: "admin",
      ADMIN_PASSWORD: "secret",
      SESSION_SECRET: "test-session-secret",
    },
  });

  t.after(async () => {
    await app.close();
  });

  const unauthorized = await app.inject({ method: "GET", url: "/api/admin/summary" });
  assert.equal(unauthorized.statusCode, 401);

  const login = await app.inject({
    method: "POST",
    url: "/api/admin/login",
    payload: { username: "admin", password: "secret" },
  });
  assert.equal(login.statusCode, 200);

  const cookieHeader = login.cookies.find((cookie) => cookie.name === "admin_session");
  assert.ok(cookieHeader);

  const summary = await app.inject({
    method: "GET",
    url: "/api/admin/summary",
    headers: {
      cookie: `admin_session=${cookieHeader.value}`,
    },
  });

  assert.equal(summary.statusCode, 200);
  const payload = summary.json();
  assert.equal(payload.totalVideos, 1);
  assert.equal(payload.totalStorageBytes, 11);
  assert.equal(payload.recentUploads.length, 1);
});
