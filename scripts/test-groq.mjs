import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const apiKey = process.env.GROQ_API_KEY?.trim();
const model = process.env.GROQ_MODEL?.trim() || "openai/gpt-oss-20b";
const endpoint = "https://api.groq.com/openai/v1/chat/completions";

if (!apiKey) {
  console.error("GROQ_API_KEY is missing from .env.local.");
  process.exitCode = 1;
} else {
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "user",
            content:
              'Classify a broken campus bicycle parking rack. Respond as a JSON object with category, severity, urgency_reason, and public_summary.',
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.1,
        max_tokens: 300,
      }),
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      const safeErrorBody = errorBody.split(apiKey).join("[REDACTED]");
      console.error(`Groq request failed (HTTP/API code: ${response.status}).`);
      console.error(safeErrorBody || response.statusText);
      process.exitCode = 1;
    } else {
      const result = await response.json();
      console.log(`Groq request succeeded using model "${model}".`);
      console.log("Model response:");
      console.log(result.choices?.[0]?.message?.content ?? result);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Groq request failed before a successful response.");
    console.error(message.split(apiKey).join("[REDACTED]"));
    process.exitCode = 1;
  }
}
