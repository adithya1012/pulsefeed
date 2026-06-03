import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";

import { appendVideo, listVideos } from "../lib/metadata.js";

async function createVideoFiles(workspaceRoot, videoid, { ext = ".mp4", filename = "clip.mp4", status = "ready", createBytes = true }) {
  const videoRoot = path.join(workspaceRoot, videoid);
  await mkdir(path.join(videoRoot, "video"), { recursive: true });
  await writeFile(path.join(videoRoot, ".pulsevault.json"), JSON.stringify({ version: 1, ext, filename, status }), "utf8");

  if (createBytes) {
    await writeFile(path.join(videoRoot, "video", `${videoid}${ext}`), "bytes", "utf8");
  }
}

test("appendVideo and listVideos return only ready videos with bytes", async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "pulsefeed-metadata-"));
  const workspaceRoot = path.join(tempRoot, "workspace");
  const dataDir = path.join(tempRoot, "data");

  await createVideoFiles(workspaceRoot, "ready-video", { status: "ready", createBytes: true });
  await createVideoFiles(workspaceRoot, "uploading-video", { status: "uploading", createBytes: true });
  await createVideoFiles(workspaceRoot, "missing-video", { status: "ready", createBytes: false });

  await appendVideo({ workspaceRoot, dataDir, videoid: "ready-video", size: 10 });
  await appendVideo({ workspaceRoot, dataDir, videoid: "uploading-video", size: 20 });
  await appendVideo({ workspaceRoot, dataDir, videoid: "missing-video", size: 30 });

  const videos = await listVideos({ workspaceRoot, dataDir });
  assert.equal(videos.length, 1);
  assert.equal(videos[0].videoid, "ready-video");
});
