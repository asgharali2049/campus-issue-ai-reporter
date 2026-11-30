import { createServerSupabaseClient } from "@/lib/supabase-server";
import { triageAndSaveReport, reportInputSchema } from "@/lib/triage";
import { generateTriage } from "@/lib/groq";

class ReportSaveError extends Error {
  constructor(
    message: string,
    readonly publicMessage: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ReportSaveError";
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsedReport = reportInputSchema.safeParse(body);
  if (!parsedReport.success) {
    return Response.json(
      {
        error:
          "Provide a title (up to 120 characters), description (up to 3000 characters), and location (up to 200 characters).",
      },
      { status: 400 },
    );
  }

  try {
    const supabase = createServerSupabaseClient();
    const result = await triageAndSaveReport(parsedReport.data, {
      analyze: generateTriage,
      save: async (report, triage) => {
        const { error } = await supabase
          .schema("public")
          .from("issues")
          .insert({
            ...report,
            ...triage,
            status: "Open",
          });

        if (error) {
          console.error("[issues] Supabase insert failed.", {
            code: error.code,
            message: error.message,
          });

          if (
            error.code === "42501" ||
            /permission denied|row-level security policy/i.test(error.message)
          ) {
            throw new ReportSaveError(
              "Supabase denied the report insert.",
              "The database rejected this report due to insert permissions. Ask the project administrator to allow inserts into public.issues for the anon role using the intended row-level security policy.",
              403,
            );
          }

          throw new ReportSaveError(
            "Supabase rejected the report insert.",
            "The database rejected this report. Check the public.issues schema and database constraints, then try again.",
            500,
          );
        }
      },
    });

    return Response.json(result, { status: 201 });
  } catch (error) {
    console.error("[issues] Report could not be saved.", {
      errorType: error instanceof Error ? error.name : "UnknownError",
    });
    if (error instanceof ReportSaveError) {
      return Response.json(
        { error: error.publicMessage },
        { status: error.status },
      );
    }

    if (
      error instanceof Error &&
      error.message === "Supabase server configuration is incomplete."
    ) {
      return Response.json(
        { error: "The server is missing Supabase configuration." },
        { status: 503 },
      );
    }

    return Response.json(
      { error: "We couldn't save your report. Please try again." },
      { status: 500 },
    );
  }
}
