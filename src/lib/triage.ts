import { z } from "zod";

export const reportInputSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().min(1).max(3000),
    location: z.string().trim().min(1).max(200),
  })
  .strict();

export const triageResultSchema = z
  .object({
    category: z.enum([
      "Infrastructure",
      "Safety",
      "Cleanliness",
      "Electrical",
      "Other",
    ]),
    severity: z.enum(["Low", "Medium", "High", "Critical"]),
    urgency_reason: z.string().trim().min(1).max(240),
    public_summary: z.string().trim().min(1).max(280),
  })
  .strict();

export type ReportInput = z.infer<typeof reportInputSchema>;
export type TriageResult = z.infer<typeof triageResultSchema>;

export const FALLBACK_TRIAGE = {
  category: "Uncategorized",
  severity: "Medium",
  urgency_reason: "AI analysis unavailable",
  public_summary: null,
} as const;

const triageCategories = [
  "Infrastructure",
  "Safety",
  "Cleanliness",
  "Electrical",
  "Other",
] as const;

export function parseTriageResponse(response: string): TriageResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(response);
  } catch {
    throw new Error("AI returned malformed JSON.");
  }

  if (typeof parsed === "object" && parsed !== null && "category" in parsed) {
    const category = parsed.category;
    if (typeof category === "string") {
      const canonicalCategory = triageCategories.find(
        (value) => category.startsWith(`${value} - `) && category.length > value.length + 3,
      );
      if (canonicalCategory) {
        parsed = { ...parsed, category: canonicalCategory };
      }
    }
  }

  return triageResultSchema.parse(parsed);
}

export async function triageAndSaveReport(
  report: ReportInput,
  dependencies: {
    analyze: (report: ReportInput) => Promise<TriageResult>;
    save: (
      report: ReportInput,
      triage: typeof FALLBACK_TRIAGE | TriageResult,
    ) => Promise<void>;
  },
): Promise<{ triage: typeof FALLBACK_TRIAGE | TriageResult; aiAnalysisAvailable: boolean }> {
  let triage: typeof FALLBACK_TRIAGE | TriageResult = FALLBACK_TRIAGE;
  let aiAnalysisAvailable = false;

  try {
    triage = await dependencies.analyze(report);
    aiAnalysisAvailable = true;
  } catch (error) {
    console.error("[triage] Provider analysis failed; saving fallback.", {
      errorType: error instanceof Error ? error.name : "UnknownError",
    });
    triage = FALLBACK_TRIAGE;
  }

  await dependencies.save(report, triage);
  return { triage, aiAnalysisAvailable };
}
