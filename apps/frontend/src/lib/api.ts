export type VideoRecord = {
  videoid: string;
  status: "ready";
  originalFilename: string | null;
  sizeBytes: number | null;
  createdAt: string;
  readyAt: string | null;
};

function getInternalBackendUrl(): string {
  return process.env.INTERNAL_BACKEND_URL ?? process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";
}

export function getPublicBackendUrl(): string {
  return process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";
}

export function getPublicSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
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