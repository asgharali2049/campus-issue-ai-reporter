import nextEnv from "@next/env";
import { createClient } from "@supabase/supabase-js";

nextEnv.loadEnvConfig(process.cwd());

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "Supabase diagnostic cannot run: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
  );
  process.exitCode = 1;
} else {
  let parsedUrl;

  try {
    parsedUrl = new URL(supabaseUrl);
  } catch {
    console.error("Supabase diagnostic cannot run: the project URL is malformed.");
    process.exitCode = 1;
  }

  if (
    parsedUrl &&
    (!["https:", "http:"].includes(parsedUrl.protocol) ||
      parsedUrl.pathname !== "/" ||
      parsedUrl.search ||
      parsedUrl.hash ||
      parsedUrl.username ||
      parsedUrl.password)
  ) {
    console.error(
      "Supabase diagnostic cannot run: use the project base URL only (no credentials, path, query, or fragment).",
    );
    process.exitCode = 1;
  } else if (parsedUrl) {
    console.log(
      `Project URL format: valid ${parsedUrl.protocol.slice(0, -1)} URL; host withheld.`,
    );
    console.log("API key: present; value withheld.");

    try {
      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      const { data, error } = await supabase
        .schema("public")
        .from("issues")
        .select("id")
        .limit(1);

      if (error) {
        console.error(
          `public.issues query failed (HTTP status ${error.status ?? "not provided"}, Postgres/API code ${error.code ?? "unknown"}).`,
        );

        if (error.code === "42501") {
          if (/permission denied for table\s+issues/i.test(error.message)) {
            console.error(
              "Cause: the anon role lacks a SQL table privilege on public.issues.",
            );
          } else if (/row-level security policy/i.test(error.message)) {
            console.error(
              "Cause: a row-level security policy denied the anon role on public.issues.",
            );
          } else {
            console.error(
              "Cause: a SQL privilege or row-level security policy denied the anon role on public.issues.",
            );
          }
          console.error(
            "Fix: grant anon the required SELECT privilege for listing and INSERT privilege for reporting, and configure RLS policies for the intended public access.",
          );
        } else if (error.status === 401 || error.status === 403) {
          console.error(
            "Cause: the API rejected the key or the database denied this role. Confirm the URL and key belong to the same project, then check database policies.",
          );
        } else if (error.status === 404 || error.code === "PGRST205") {
          console.error(
            "Cause: the API endpoint or public.issues table was not found. Verify the project URL, project status, and exposed table name.",
          );
        } else {
          console.error(
            "Cause: the request reached an error. Check the Supabase API and database configuration.",
          );
        }

        process.exitCode = 1;
      } else {
        console.log(
          `Connection verified: public.issues query succeeded (${data.length} row(s) returned).`,
        );
      }
    } catch {
      console.error(
        "Supabase diagnostic could not complete the query. Check network access and the project URL; no request details or credentials were logged.",
      );
      process.exitCode = 1;
    }
  }
}
