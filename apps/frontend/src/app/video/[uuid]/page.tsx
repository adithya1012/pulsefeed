import Link from "next/link";
import { notFound } from "next/navigation";

import { CopyLinkButton } from "@/components/copy-link-button";
import { buildPlaybackUrl, buildSharePath, getPublicSiteUrl, getVideo } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function VideoDetailPage({ params }: { params: Promise<{ uuid: string }> }) {
  const { uuid } = await params;
  const video = await getVideo(uuid);

  if (!video) {
    notFound();
  }

  const shareUrl = `${getPublicSiteUrl()}${buildSharePath(video.videoid)}`;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-8 lg:px-10">
      <div className="flex items-center justify-between pb-8">
        <Link className="text-sm font-semibold text-rose-200 transition hover:text-rose-100" href="/feed">
          ← Back to feed
        </Link>
        <CopyLinkButton url={shareUrl} />
      </div>

      <section className="flex flex-1 items-center justify-center">
        <div className="flex w-full items-center justify-center overflow-hidden rounded-[2rem] border border-white/10 bg-black/70 p-2 shadow-[0_20px_60px_rgba(2,6,23,0.5)] sm:p-4">
          <video
            className="max-h-[calc(100vh-9rem)] max-w-full rounded-[1.5rem] bg-black"
            controls
            playsInline
            preload="metadata"
            src={buildPlaybackUrl(video.videoid)}
          />
        </div>
      </section>
    </main>
  );
}