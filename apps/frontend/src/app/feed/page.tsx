import Link from "next/link";

import { VideoGrid } from "@/components/video-grid";
import { getVideos } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const videos = await getVideos();

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-6 py-8 sm:px-10 lg:px-12">
      <header className="flex flex-col gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-cyan-200/70">Public Dashboard</p>
          <h1 className="mt-3 font-[var(--font-space-grotesk)] text-4xl font-bold text-white sm:text-5xl">Ready video feed</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-300">
            Every item below is streamed directly from the Fastify backend using the PulseVault video route.
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm text-slate-300">
          <span className="rounded-full border border-cyan-300/25 bg-cyan-300/10 px-4 py-2 font-semibold text-cyan-100">
            {videos.length} ready
          </span>
          <Link className="text-white/70 transition hover:text-white" href="/">
            Back home
          </Link>
        </div>
      </header>

      <section className="py-10">
        <VideoGrid videos={videos} />
      </section>
    </main>
  );
}