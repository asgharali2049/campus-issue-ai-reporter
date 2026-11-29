import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Issue } from "@/types/issue";

const issuesFilePath = path.join(process.cwd(), "src", "data", "issues.json");

export async function readIssues(): Promise<Issue[]> {
  const contents = await readFile(issuesFilePath, "utf8");
  return JSON.parse(contents) as Issue[];
}

export async function saveIssue(issue: Issue): Promise<void> {
  const issues = await readIssues();
  issues.push(issue);
  await writeFile(issuesFilePath, `${JSON.stringify(issues, null, 2)}\n`, "utf8");
}
