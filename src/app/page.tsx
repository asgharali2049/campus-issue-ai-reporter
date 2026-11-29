import Link from "next/link";
import RecentIssues from "@/components/recent-issues";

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

        <RecentIssues />
      </main>
    </div>
  );
}
