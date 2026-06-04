export type VideoRecord = {
  videoid: string;
  status: "ready";
  originalFilename: string | null;
  sizeBytes: number | null;
  createdAt: string;
  readyAt: string | null;
};

// INTERNAL_BACKEND_URL is used for server-to-server fetches (e.g. http://backend:4000 inside Docker).
// BACKEND_PUBLIC_URL is the browser-facing origin, read at Node.js runtime — NOT a NEXT_PUBLIC_ var
// so Docker / the server can change it without rebuilding the image.
function getInternalBackendUrl(): string {
  return process.env.INTERNAL_BACKEND_URL ?? process.env.BACKEND_PUBLIC_URL ?? "http://localhost:4000";
}

export function getPublicBackendUrl(): string {
  return process.env.BACKEND_PUBLIC_URL ?? "http://localhost:4000";
}

export function getPublicSiteUrl(): string {
  return process.env.SITE_PUBLIC_URL ?? "http://localhost:3000";
}

export async function getVideos(): Promise<VideoRecord[]> {
  const response = await fetch(`${getInternalBackendUrl()}/api/videos`, {
    cache: "no-store"
  });

  if (!response.ok) {
    return [];
  }

  const payload = (await response.json()) as { videos: VideoRecord[] };

  return payload.videos;
}

export async function getVideo(videoid: string): Promise<VideoRecord | null> {
  const response = await fetch(`${getInternalBackendUrl()}/api/videos/${videoid}`, {
    cache: "no-store"
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to load video.");
  }

  const payload = (await response.json()) as { video: VideoRecord };

  return payload.video;
}

export function buildPlaybackUrl(videoid: string): string {
  return `${getPublicBackendUrl()}/${videoid}`;
}

export function buildSharePath(videoid: string): string {
  return `/video/${videoid}`;
}