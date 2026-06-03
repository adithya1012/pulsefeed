import { access, mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const INDEX_FILE = "videos.json";
let appendQueue = Promise.resolve();

async function ensureIndexFile(dataDir) {
  await mkdir(dataDir, { recursive: true });
  const indexPath = path.join(dataDir, INDEX_FILE);

  try {
    await access(indexPath);
  } catch {
    await writeFile(indexPath, "[]\n", "utf8");
  }

  return indexPath;
}

async function readJsonFile(filePath, fallback) {
  try {
    const content = await readFile(filePath, "utf8");
    return JSON.parse(content);
  } catch {
    return fallback;
  }
}

async function atomicWriteJson(filePath, value) {
  const tempPath = `${filePath}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(tempPath, filePath);
}

function sidecarPath(workspaceRoot, videoid) {
  return path.join(workspaceRoot, videoid, ".pulsevault.json");
}

function bytesPath(workspaceRoot, videoid, ext) {
  return path.join(workspaceRoot, videoid, "video", `${videoid}${ext}`);
}

export async function appendVideo({ workspaceRoot, dataDir, videoid, size }) {
  appendQueue = appendQueue.then(async () => {
    const indexPath = await ensureIndexFile(dataDir);
    const sidecar = await readJsonFile(sidecarPath(workspaceRoot, videoid), null);

    if (!sidecar?.ext) {
      return;
    }

    const videos = await readJsonFile(indexPath, []);
    videos.push({
      videoid,
      title: sidecar.filename || videoid,
      ext: sidecar.ext,
      size,
      createdAt: Date.now(),
    });

    await atomicWriteJson(indexPath, videos);
  });

  return appendQueue;
}

export async function listVideos({ workspaceRoot, dataDir }) {
  const indexPath = await ensureIndexFile(dataDir);
  const videos = await readJsonFile(indexPath, []);

  const checks = await Promise.all(
    videos.map(async (video) => {
      const sidecar = await readJsonFile(sidecarPath(workspaceRoot, video.videoid), null);
      if (!sidecar || sidecar.status !== "ready") {
        return null;
      }

      const ext = sidecar.ext || video.ext;
      const filePath = bytesPath(workspaceRoot, video.videoid, ext);

      try {
        const fileStat = await stat(filePath);
        return {
          ...video,
          ext,
          size: Number.isFinite(video.size) ? video.size : fileStat.size,
        };
      } catch {
        return null;
      }
    })
  );

  return checks
    .filter(Boolean)
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
}
