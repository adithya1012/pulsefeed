import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-8 sm:px-10 lg:px-12">
      <header className="flex items-center justify-between border-b border-white/10 pb-6">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-rose-200/75">Open Source Video Feed</p>
          <h1 className="mt-2 font-[var(--font-space-grotesk)] text-2xl font-bold text-white sm:text-3xl">
            <span className="text-rose-500">Pulse</span>
            Feed
          </h1>
        </div>
        <Link
          className="rounded-full border border-white/15 bg-white/8 px-5 py-2 text-sm font-semibold text-white transition hover:border-white/35 hover:bg-white/14"
          href="/feed"
        >
          Enter dashboard
        </Link>
      </header>

      <section className="grid flex-1 items-center gap-10 py-14 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-8">
          <div className="inline-flex rounded-full border border-rose-400/20 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-100">
            Open source • Self-hosted • Made for Pulse uploads
          </div>
          <div className="space-y-6">
            <h2 className="max-w-3xl font-[var(--font-space-grotesk)] text-5xl font-bold leading-[0.95] text-white sm:text-6xl lg:text-7xl">
              Upload, browse, and share short-form Pulse videos in one public feed.
            </h2>
            <p className="max-w-2xl text-lg leading-8 text-slate-300">
              PulseFeed is a lightweight home for videos captured with Pulse. It is designed for quick discovery,
              direct playback, and simple sharing without hiding the feed behind accounts or extra friction.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              className="rounded-full bg-rose-500 px-6 py-3 text-sm font-bold uppercase tracking-[0.2em] text-white transition hover:bg-rose-400"
              href="/feed"
            >
              View the feed
            </Link>
            <a
              className="rounded-full border border-white/15 px-6 py-3 text-sm font-bold uppercase tracking-[0.2em] text-white transition hover:border-white/35 hover:bg-white/10"
              href="https://github.com/mieweb/pulsevault"
              rel="noreferrer"
              target="_blank"
            >
              PulseVault plugin
            </a>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-[linear-gradient(180deg,rgba(24,24,27,0.96),rgba(63,18,24,0.92))] p-8 shadow-[0_30px_80px_rgba(2,6,23,0.55)]">
          <div className="absolute inset-x-8 top-6 h-px bg-gradient-to-r from-transparent via-rose-300/60 to-transparent" />
          <div className="space-y-8">
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-rose-200/80">Why PulseFeed</p>
              <h3 className="mt-3 font-[var(--font-space-grotesk)] text-3xl font-semibold text-white">Fast to upload, easy to watch</h3>
            </div>
            <div className="grid gap-4 text-sm text-slate-200/80">
              <div className="rounded-[1.5rem] border border-white/10 bg-white/6 p-5">
                <p className="text-xs uppercase tracking-[0.28em] text-rose-100/80">Short-form feed</p>
                <p className="mt-2 text-base text-white">A single place to explore the newest Pulse uploads and play them instantly.</p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-white/6 p-5">
                <p className="text-xs uppercase tracking-[0.28em] text-rose-100/80">Simple sharing</p>
                <p className="mt-2 text-base text-white">Every video gets a dedicated page so links are easy to pass around and revisit.</p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-white/6 p-5">
                <p className="text-xs uppercase tracking-[0.28em] text-rose-100/80">Self-hosted control</p>
                <p className="mt-2 text-base text-white">Keep the experience lightweight and open while staying in control of where the videos live.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}