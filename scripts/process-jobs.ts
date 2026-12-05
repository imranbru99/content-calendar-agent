import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvFile() {
  if (process.env.DATABASE_URL) return;
  const text = readFileSync(resolve(process.cwd(), ".env"), "utf8");
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

async function main() {
  loadEnvFile();
  const { prisma } = await import("../src/lib/db");
  const { processDueJobs } = await import("../src/lib/jobs");
  try {
    const summary = await processDueJobs();
    console.log(
      `Processed ${summary.processed} job(s): ${summary.completed} completed, ${summary.failed} failed.`,
    );
    await prisma.$disconnect();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

void main();
