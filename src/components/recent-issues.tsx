"use client";

import { useEffect, useState } from "react";
import { supabase, type Database } from "@/lib/supabase";

type RecentIssue = Pick<
  Database["public"]["Tables"]["issues"]["Row"],
  | "id"
  | "title"
  | "location"
  | "category"
  | "severity"
  | "public_summary"
  | "urgency_reason"
  | "created_at"
>;

function formatSubmissionDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function RecentIssues() {
  const [issues, setIssues] = useState<RecentIssue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    async function loadIssues() {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const { data, error } = await supabase
          .schema("public")
          .from("issues")
          .select(
            "id, title, location, category, severity, public_summary, urgency_reason, created_at",
          )
          .order("created_at", { ascending: false });

        if (!isCurrent) return;
        if (error) {
          setErrorMessage(`Issues could not be loaded: ${error.message}`);
          setIsLoading(false);
          return;
        }

        setIssues(data ?? []);
      } catch (error) {
        if (!isCurrent) return;
        const details =
          error instanceof Error ? error.message : "An unexpected error occurred.";
        setErrorMessage(`Issues could not be loaded: ${details}`);
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void loadIssues();
    return () => {
      isCurrent = false;
    };
  }, [retryCount]);

  return (
    <section className="border-t border-zinc-200 py-10 sm:py-12 dark:border-zinc-800">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Recent Issues</h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Stay up to date with what’s happening around campus.
        </p>
      </div>

      {isLoading ? (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-zinc-200 bg-white/60 px-6 py-10 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400"
        >
          Loading recent issues...
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-red-300 bg-red-50 px-6 py-6 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
        >
          <p>{errorMessage}</p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="mt-3 font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      ) : issues.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-6 py-10 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No issues have been reported yet.
          </p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {issues.map((issue) => (
            <li
              key={issue.id}
              className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-semibold">{issue.title}</h3>
                <div className="flex shrink-0 flex-wrap justify-end gap-2">
                  <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                    {issue.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      issue.severity === "Critical" || issue.severity === "High"
                        ? "bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200"
                        : "bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-200"
                    }`}
                  >
                    {issue.severity}
                  </span>
                </div>
              </div>
              {issue.public_summary && (
                <p className="mt-3 text-sm text-zinc-700 dark:text-zinc-300">
                  {issue.public_summary}
                </p>
              )}
              {issue.urgency_reason &&
                issue.urgency_reason !== "AI analysis unavailable" && (
                  <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400">
                    <span className="font-medium">Urgency:</span>{" "}
                    {issue.urgency_reason}
                  </p>
                )}
              {issue.urgency_reason === "AI analysis unavailable" && (
                <p className="mt-3 text-xs text-amber-800 dark:text-amber-300">
                  AI analysis unavailable; this report uses preliminary defaults.
                </p>
              )}
              <dl className="mt-4 grid gap-3 text-sm">
                <div>
                  <dt className="text-zinc-500 dark:text-zinc-400">Location</dt>
                  <dd className="mt-0.5">{issue.location}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">Category</dt>
                    <dd className="mt-0.5">{issue.category}</dd>
                  </div>
                  <div className="text-right">
                    <dt className="text-zinc-500 dark:text-zinc-400">Submitted</dt>
                    <dd className="mt-0.5">{formatSubmissionDate(issue.created_at)}</dd>
                  </div>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
