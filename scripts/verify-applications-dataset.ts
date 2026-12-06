import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { parseApplicationsDataset } from "../lib/applications/dataset-schema";
import { reconcileApplicationsDataset } from "../lib/applications/integrity-report";

function option(name: string): string | undefined {
  const prefix = `${name}=`;
  return process.argv.find((value) => value.startsWith(prefix))?.slice(prefix.length);
}

async function main(): Promise<void> {
  const file = resolve(process.cwd(), option("--file") ?? "prisma/data/applications/zyron-applications-v1.json");
  const dataset = parseApplicationsDataset(JSON.parse(await readFile(file, "utf8")));
  const report = reconcileApplicationsDataset(dataset);
  console.log(JSON.stringify(report, null, 2));
  if (!report.valid) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
