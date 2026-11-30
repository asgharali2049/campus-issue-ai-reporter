This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Supabase diagnostics

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`, then run:

```bash
node scripts/check-supabase.mjs
```

The diagnostic checks a read-only query against `public.issues`. It reports the result and safe error codes without logging the project URL or API key.

## AI issue triage

Configure these server environment variables:

- `GROQ_API_KEY` — Groq Cloud API key. Keep it server-side; do not use a `NEXT_PUBLIC_` prefix.
- `GROQ_MODEL` — optional Groq model name. Defaults to `openai/gpt-oss-20b`.

Report submission runs triage on the server using Groq Cloud's OpenAI-compatible chat completions API in JSON mode, validates the response with Zod, and saves through the Supabase anon key, so existing grants and row-level security policies remain in force. If Groq is unavailable or returns invalid data, the report is saved with `Uncategorized`, `Medium`, `AI analysis unavailable`, and a null public summary. Database insertion failures are shown as submission errors rather than success.

To test Groq independently of Supabase, run `node scripts/test-groq.mjs` from the project root. The script loads `.env.local` and does not print the API key.

The existing typed `public.issues` schema includes `title`, `description`, `location`, `category`, `severity`, `public_summary`, `urgency_reason`, `status`, and `created_at`; no migration was added. Verify those columns and anon `INSERT` grants/RLS policies in the target Supabase project before deployment.

Run the triage validation and persistence tests with:

```bash
npm test
```

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
