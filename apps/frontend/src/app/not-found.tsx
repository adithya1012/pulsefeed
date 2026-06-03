import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center px-6 text-center">
      <p className="text-xs uppercase tracking-[0.4em] text-cyan-200/70">Video not found</p>
      <h1 className="mt-4 font-[var(--font-space-grotesk)] text-4xl font-bold text-white">That upload is not ready yet.</h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-slate-300">
        The URL may be incorrect, or the upload has not finished and been marked ready by the backend yet.
      </p>
      <div className="mt-8 flex gap-4">
        <Link className="rounded-full bg-cyan-300 px-6 py-3 text-sm font-bold uppercase tracking-[0.2em] text-slate-950" href="/feed">
          Go to feed
        </Link>
        <Link className="rounded-full border border-white/15 px-6 py-3 text-sm font-bold uppercase tracking-[0.2em] text-white" href="/">
          Home
        </Link>
      </div>
    </main>
  );
}