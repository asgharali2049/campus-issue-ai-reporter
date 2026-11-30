import { generateTriage } from "@/lib/groq";
import { reportInputSchema } from "@/lib/triage";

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
    const triage = await generateTriage(parsedReport.data);
    return Response.json(triage);
  } catch (error) {
    console.error("[triage] Analysis request failed.", {
      errorType: error instanceof Error ? error.name : "UnknownError",
    });
    return Response.json(
      { error: "AI triage is temporarily unavailable." },
      { status: 503 },
    );
  }
}
