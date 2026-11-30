import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FALLBACK_TRIAGE,
  parseTriageResponse,
  reportInputSchema,
  triageAndSaveReport,
  triageResultSchema,
  type ReportInput,
  type TriageResult,
} from "../src/lib/triage";
import { POST as triagePost } from "../src/app/api/triage/route";
import { generateTriage } from "../src/lib/groq";

const report: ReportInput = {
  title: "Damaged stair railing",
  description: "The handrail is loose on the second-floor stairwell.",
  location: "Academic Block - second floor",
};

const infrastructureTriage: TriageResult = {
  category: "Infrastructure",
  severity: "Medium",
  urgency_reason: "The loose handrail may need repair, but no injury or immediate danger is reported.",
  public_summary: "A loose handrail was reported in the Academic Block stairwell.",
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("report validation", () => {
  it("accepts a normal campus issue report", () => {
    expect(reportInputSchema.safeParse(report).success).toBe(true);
  });

  describe("triage API request handling", () => {
    it("returns a client error for malformed JSON", async () => {
      const response = await triagePost(
        new Request("http://localhost/api/triage", {
          method: "POST",
          body: "{invalid",
        }),
      );

      expect(response.status).toBe(400);
      await expect(response.json()).resolves.toEqual({
        error: "Request body must be valid JSON.",
      });
    });

    it("rejects invalid input without calling the provider", async () => {
      const response = await triagePost(
        new Request("http://localhost/api/triage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: " ", description: "Broken", location: "Library" }),
        }),
      );

      expect(response.status).toBe(400);
    });

    it("returns a safe provider-unavailable response when no API key is configured", async () => {
      vi.spyOn(console, "error").mockImplementation(() => undefined);
      vi.stubEnv("GROQ_API_KEY", "");
      const response = await triagePost(
        new Request("http://localhost/api/triage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(report),
        }),
      );

      expect(response.status).toBe(503);
      await expect(response.json()).resolves.toEqual({
        error: "AI triage is temporarily unavailable.",
      });
    });
  });

  it("rejects missing and overlong required fields", () => {
    expect(reportInputSchema.safeParse({ title: " ", location: "Library" }).success).toBe(
      false,
    );
    expect(
      reportInputSchema.safeParse({
        ...report,
        description: "x".repeat(3001),
      }).success,
    ).toBe(false);
  });
});

describe("AI triage response validation", () => {
  it.each([
    ["infrastructure", infrastructureTriage],
    [
      "electrical issue",
      {
        ...infrastructureTriage,
        category: "Electrical",
        severity: "High",
        urgency_reason: "The report describes exposed wiring, which may present a safety concern.",
      },
    ],
    [
      "safety-related report",
      {
        ...infrastructureTriage,
        category: "Safety",
        severity: "Critical",
        urgency_reason: "The reported active hazard suggests immediate serious danger requiring human attention.",
      },
    ],
  ])("accepts a structured %s assessment", (_scenario, assessment) => {
    expect(triageResultSchema.safeParse(assessment).success).toBe(true);
  });

  describe("Groq Cloud integration", () => {
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    });

    it("sends a JSON-mode chat request with a server-side bearer token", async () => {
      vi.stubEnv("GROQ_API_KEY", "test-token");
      vi.stubEnv("GROQ_MODEL", "test-model");
      const fetchMock = vi.fn<typeof fetch>(async () =>
        Response.json({
          choices: [
            {
              message: {
                role: "assistant",
                content: JSON.stringify(infrastructureTriage),
              },
            },
          ],
        }),
      );
      vi.stubGlobal("fetch", fetchMock);

      await expect(generateTriage(report)).resolves.toEqual(infrastructureTriage);

      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe("https://api.groq.com/openai/v1/chat/completions");
      expect(init?.method).toBe("POST");
      expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer test-token");
      const body = JSON.parse(String(init?.body)) as {
        model: string;
        response_format: { type: string };
      };
      expect(body).toMatchObject({
        model: "test-model",
        response_format: { type: "json_object" },
      });
    });

    it("rejects malformed or schema-invalid Groq content", async () => {
      vi.stubEnv("GROQ_API_KEY", "test-token");
      vi.stubGlobal(
        "fetch",
        vi.fn(async () =>
          Response.json({
            choices: [{ message: { content: '{"category":"Medical"}' } }],
          }),
        ),
      );

      await expect(generateTriage(report)).rejects.toThrow();
    });

    it("surfaces provider status and message to the server-side caller", async () => {
      vi.stubEnv("GROQ_API_KEY", "test-token");
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => new Response("model not available", { status: 404 })),
      );

      await expect(generateTriage(report)).rejects.toThrow(
        "Groq API request failed with status 404.",
      );
    });

    it("rejects missing Groq credentials without making a request", async () => {
      vi.stubEnv("GROQ_API_KEY", "");
      const fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);

      await expect(generateTriage(report)).rejects.toThrow(
        "Groq API key is not configured.",
      );
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  it("rejects malformed JSON", () => {
    expect(() => parseTriageResponse("{not json")).toThrow("malformed JSON");
  });

  it("uses the persistence fallback when model output is malformed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const save = vi.fn(async () => undefined);
    const result = await triageAndSaveReport(report, {
      analyze: async () => parseTriageResponse("{not json"),
      save,
    });

    expect(result.triage).toEqual(FALLBACK_TRIAGE);
    expect(result.aiAnalysisAvailable).toBe(false);
    expect(save).toHaveBeenCalledWith(report, FALLBACK_TRIAGE);
  });

  it("rejects invalid categories, missing fields, and extra fields", () => {
    expect(() =>
      parseTriageResponse(
        JSON.stringify({ ...infrastructureTriage, category: "Medical" }),
      ),
    ).toThrow();
    expect(() =>
      parseTriageResponse(
        JSON.stringify({ category: "Safety", severity: "High" }),
      ),
    ).toThrow();
    expect(() =>
      parseTriageResponse(
        JSON.stringify({ ...infrastructureTriage, internal_note: "hidden" }),
      ),
    ).toThrow();
  });

  it("normalizes a valid category followed by a descriptive subtype", () => {
    expect(
      parseTriageResponse(
        JSON.stringify({
          ...infrastructureTriage,
          category: "Infrastructure - Bicycle Parking",
        }),
      ),
    ).toEqual(infrastructureTriage);
  });
});

describe("report persistence fallback", () => {
  it("saves a report with fallback values when AI analysis fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const save = vi.fn(async () => undefined);
    const result = await triageAndSaveReport(report, {
      analyze: vi.fn(async () => {
        throw new Error("Provider unavailable");
      }),
      save,
    });

    expect(result).toEqual({
      triage: FALLBACK_TRIAGE,
      aiAnalysisAvailable: false,
    });
    expect(save).toHaveBeenCalledOnce();
    expect(save).toHaveBeenCalledWith(report, FALLBACK_TRIAGE);
  });

  it("returns a valid AI assessment for persistence", async () => {
    const save = vi.fn(async () => undefined);
    const result = await triageAndSaveReport(report, {
      analyze: vi.fn(async () => infrastructureTriage),
      save,
    });

    expect(result.aiAnalysisAvailable).toBe(true);
    expect(result.triage).toEqual(infrastructureTriage);
    expect(save).toHaveBeenCalledWith(report, infrastructureTriage);
  });

  it("reports database insertion failure without disguising it as success", async () => {
    const save = vi.fn(async () => {
      throw new Error("Insert failed");
    });

    await expect(
      triageAndSaveReport(report, {
        analyze: vi.fn(async () => infrastructureTriage),
        save,
      }),
    ).rejects.toThrow("Insert failed");
  });
});
