import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      <header className="border-b border-zinc-200/80 bg-white/80 dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="mx-auto flex w-full max-w-6xl items-center px-6 py-5 sm:px-8">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Campus Issue <span className="text-teal-600 dark:text-teal-400">AI Reporter</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 sm:px-8">
        <section className="py-20 sm:py-28">
          <div className="max-w-3xl">
            <p className="mb-5 text-sm font-semibold tracking-wide text-teal-700 uppercase dark:text-teal-400">
              A better campus starts with being heard
            </p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
              Make campus issues{" "}
              <span className="text-teal-700 dark:text-teal-400">easier to solve.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
              Broken facilities and everyday campus problems can go unnoticed.
              Report an issue in one place so it can reach the right people and
              get the attention it needs.
            </p>
            <Link
              href="/report"
              className="mt-9 inline-flex min-h-14 items-center justify-center rounded-xl bg-teal-700 px-7 text-base font-semibold text-white shadow-sm transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400"
            >
              Report an Issue
              <span aria-hidden="true" className="ml-3 text-xl">
                &rarr;
              </span>
            </Link>
          </div>
        </section>

        <section className="border-t border-zinc-200 py-10 sm:py-12 dark:border-zinc-800">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Recent Issues</h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Stay up to date with what’s happening around campus.
              </p>
            </div>
          </div>
          <div className="mt-6 rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-6 py-10 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Recent reports will appear here.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
