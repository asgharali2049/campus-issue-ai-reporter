"use client";

import Link from "next/link";
import { type FormEvent, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

const campusAreas = [
  "Main Gate",
  "Academic Block",
  "Hostel Area",
  "Cafeteria",
  "Library",
  "Sports Complex",
  "Other",
];

export default function ReportPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const isSubmittingRef = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmittingRef.current) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const campusArea = String(formData.get("location") ?? "").trim();
    const specificLocation = String(
      formData.get("specificLocation") ?? "",
    ).trim();

    if (!title || !description || !campusArea) {
      setErrorMessage("Enter a title and description, and select a campus area.");
      setSuccessMessage("");
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const location = specificLocation
        ? `${campusArea} - ${specificLocation}`
        : campusArea;
      const { error } = await supabase
        .schema("public")
        .from("issues")
        .insert({
          title,
          description,
          location,
          category: "Uncategorized",
          severity: "Medium",
          status: "Open",
          public_summary: null,
          urgency_reason: null,
        });

      if (error) {
        setErrorMessage(`Issue could not be submitted: ${error.message}`);
        return;
      }

      form.reset();
      setSuccessMessage("Issue submitted successfully. Thank you for your report.");
    } catch (error) {
      const details =
        error instanceof Error ? error.message : "An unexpected error occurred.";
      setErrorMessage(`Issue could not be submitted: ${details}`);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex flex-1 flex-col bg-zinc-50 px-6 py-10 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50 sm:py-16">
      <div className="mx-auto w-full max-w-2xl">
        <Link
          href="/"
          className="text-sm font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
        >
          &larr; Back to home
        </Link>

        <div className="mt-8">
          <p className="text-sm font-semibold tracking-wide text-teal-700 uppercase dark:text-teal-400">
            Help improve your campus
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Report an Issue
          </h1>
          <p className="mt-3 text-zinc-600 dark:text-zinc-400">
            Share a few details so the right people can look into it.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          aria-busy={isSubmitting}
          className="mt-8 space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8"
        >
          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
            >
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p
              role="status"
              className="rounded-lg border border-teal-300 bg-teal-50 px-4 py-3 text-sm text-teal-900 dark:border-teal-900 dark:bg-teal-950/50 dark:text-teal-200"
            >
              {successMessage}
            </p>
          )}

          <div>
            <label htmlFor="title" className="mb-2 block text-sm font-medium">
              Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              className="min-h-12 w-full rounded-lg border border-zinc-300 bg-white px-4 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-teal-400 dark:focus:ring-teal-400/20"
              placeholder="Briefly describe the issue"
            />
          </div>

          <div>
            <label htmlFor="description" className="mb-2 block text-sm font-medium">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={5}
              className="w-full resize-y rounded-lg border border-zinc-300 bg-white px-4 py-3 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-teal-400 dark:focus:ring-teal-400/20"
              placeholder="Tell us what happened and any helpful details"
            />
          </div>

          <div>
            <label htmlFor="location" className="mb-2 block text-sm font-medium">
              Location
            </label>
            <select
              id="location"
              name="location"
              required
              defaultValue=""
              className="min-h-12 w-full rounded-lg border border-zinc-300 bg-white px-4 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-teal-400 dark:focus:ring-teal-400/20"
            >
              <option value="" disabled>
                Select a campus area
              </option>
              {campusAreas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="specificLocation" className="mb-2 block text-sm font-medium">
              Specific location{" "}
              <span className="font-normal text-zinc-500">(optional)</span>
            </label>
            <input
              id="specificLocation"
              name="specificLocation"
              type="text"
              className="min-h-12 w-full rounded-lg border border-zinc-300 bg-white px-4 text-base outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-zinc-700 dark:bg-zinc-950 dark:focus:border-teal-400 dark:focus:ring-teal-400/20"
              placeholder="e.g. Room 204 or near the east entrance"
            />
          </div>

          <div>
            <label htmlFor="photo" className="mb-2 block text-sm font-medium">
              Photo <span className="font-normal text-zinc-500">(optional)</span>
            </label>
            <input
              id="photo"
              name="photo"
              type="file"
              accept="image/*"
              className="block w-full cursor-pointer rounded-lg border border-zinc-300 bg-white text-sm text-zinc-600 file:mr-4 file:min-h-12 file:border-0 file:bg-zinc-100 file:px-4 file:font-medium file:text-zinc-800 hover:file:bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-100 dark:hover:file:bg-zinc-700"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-teal-700 px-6 text-base font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400 sm:w-auto"
          >
            {isSubmitting ? "Submitting..." : "Submit Issue"}
          </button>
        </form>
      </div>
    </main>
  );
}
