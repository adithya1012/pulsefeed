import Link from "next/link";

import { buildPlaybackUrl, buildSharePath, type VideoRecord } from "@/lib/api";

type VideoGridProps = {
  videos: VideoRecord[];
};

function formatTimestamp(value: string | null): string {
  if (!value) {
    return "Just uploaded";
  }

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function formatBytes(value: number | null): string {
  if (!value) {
    return "Unknown size";
  }

  const units = ["B", "KB", "MB", "GB"];
  let size = value;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }

  return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

export function VideoGrid({ videos }: VideoGridProps) {
  if (videos.length === 0) {
    return (
      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 text-white/75 backdrop-blur">
        <p className="text-lg font-semibold text-white">No ready videos yet.</p>
        <p className="mt-2 text-sm text-white/60">
          Reserve an upload from the Pulse mobile app, finish the TUS upload, and the feed will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {videos.map((video) => (
        <article
          className="group overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/70 shadow-[0_20px_60px_rgba(15,23,42,0.45)] backdrop-blur transition hover:-translate-y-1 hover:border-cyan-300/40"
          key={video.videoid}
        >
          <video
            className="aspect-[4/5] w-full bg-slate-900 object-cover"
            controls
            playsInline
            preload="metadata"
            src={buildPlaybackUrl(video.videoid)}
          />
          <div className="space-y-4 p-5 text-white">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-cyan-200/70">Pulse Upload</p>
                <h2 className="mt-2 text-lg font-semibold leading-tight text-white">
                  {video.originalFilename ?? video.videoid}
                </h2>
              </div>
              <span className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-100">
                Ready
              </span>
            </div>
            <div className="flex items-center justify-between text-sm text-white/60">
              <span>{formatTimestamp(video.readyAt ?? video.createdAt)}</span>
              <span>{formatBytes(video.sizeBytes)}</span>
            </div>
            <Link
              className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-200 transition hover:text-cyan-100"
              href={buildSharePath(video.videoid)}
            >
              Open share page
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}