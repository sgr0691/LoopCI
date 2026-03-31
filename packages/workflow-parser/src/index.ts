import { readFile } from "node:fs/promises";

export type LoopciWorkflow = {
  name: string;
  jobs: Array<{ id: string; steps: Array<{ name?: string; run?: string }> }>;
};

function unquote(value: string): string {
  return value.trim().replace(/^['\"]|['\"]$/g, "");
}

export async function parseWorkflowFromFile(path: string): Promise<LoopciWorkflow> {
  const source = await readFile(path, "utf8");
  const lines = source.split(/\r?\n/);

  let name = "unnamed-workflow";
  const jobs: Array<{ id: string; steps: Array<{ name?: string; run?: string }> }> = [];

  let inJobs = false;
  let currentJob: { id: string; steps: Array<{ name?: string; run?: string }> } | null = null;
  let currentStep: { name?: string; run?: string } | null = null;

  for (const rawLine of lines) {
    const line = rawLine.replace(/\t/g, "    ");
    const indent = line.match(/^\s*/)?.[0].length ?? 0;
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    if (trimmed.startsWith("name:")) {
      name = unquote(trimmed.slice(5));
      continue;
    }

    if (trimmed === "jobs:") {
      inJobs = true;
      continue;
    }

    if (!inJobs) {
      continue;
    }

    if (indent === 2 && trimmed.endsWith(":")) {
      currentJob = { id: trimmed.slice(0, -1), steps: [] };
      jobs.push(currentJob);
      currentStep = null;
      continue;
    }

    if (!currentJob) {
      continue;
    }

    if (indent >= 6 && trimmed.startsWith("- name:")) {
      currentStep = { name: unquote(trimmed.slice(7)) };
      currentJob.steps.push(currentStep);
      continue;
    }

    if (indent >= 8 && trimmed.startsWith("run:")) {
      if (!currentStep) {
        currentStep = {};
        currentJob.steps.push(currentStep);
      }
      currentStep.run = unquote(trimmed.slice(4));
    }
  }

  return { name, jobs };
}
