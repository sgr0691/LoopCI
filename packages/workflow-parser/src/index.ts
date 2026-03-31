import { readFile } from "node:fs/promises";

export type LoopciStep = {
  id: string;
  name?: string;
  run?: string;
  env: Record<string, string>;
  workingDirectory?: string;
};

export type LoopciJob = {
  id: string;
  needs: string[];
  env: Record<string, string>;
  workingDirectory?: string;
  steps: LoopciStep[];
};

export type LoopciWorkflow = {
  name: string;
  jobs: LoopciJob[];
};

export type ParserCapabilityIssue = {
  path: string;
  feature: string;
  reason: string;
};

export type ParserCapabilityReport = {
  supported: boolean;
  issues: ParserCapabilityIssue[];
};

export type ParseWorkflowResult = {
  workflow: LoopciWorkflow;
  capabilityReport: ParserCapabilityReport;
};

type ParsedYamlNode = {
  value?: string;
  indent: number;
  raw: string;
};

function unquote(value: string): string {
  return value.trim().replace(/^['\"]|['\"]$/g, "");
}

function parseKeyValue(line: string): { key: string; value: string } | null {
  const index = line.indexOf(":");
  if (index === -1) {
    return null;
  }

  const key = line.slice(0, index).trim();
  const value = line.slice(index + 1).trim();
  return { key, value };
}

function parseInlineList(value: string): string[] {
  if (!value.startsWith("[") || !value.endsWith("]")) {
    return [unquote(value)];
  }

  return value
    .slice(1, -1)
    .split(",")
    .map((entry) => unquote(entry.trim()))
    .filter(Boolean);
}

function parseNode(rawLine: string): ParsedYamlNode | null {
  const raw = rawLine.replace(/\t/g, "    ");
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("#")) {
    return null;
  }

  return {
    value: trimmed,
    indent: raw.match(/^\s*/)?.[0].length ?? 0,
    raw
  };
}

export async function parseWorkflowFromFile(path: string): Promise<LoopciWorkflow> {
  const { workflow } = await parseWorkflowWithReportFromFile(path);
  return workflow;
}

export async function parseWorkflowWithReportFromFile(path: string): Promise<ParseWorkflowResult> {
  const source = await readFile(path, "utf8");
  return parseWorkflowWithReport(source);
}

export function parseWorkflowWithReport(source: string): ParseWorkflowResult {
  const lines = source.split(/\r?\n/);

  let name = "unnamed-workflow";
  const jobs: LoopciJob[] = [];
  const issues: ParserCapabilityIssue[] = [];

  let inJobs = false;
  let currentJob: LoopciJob | null = null;
  let currentStep: LoopciStep | null = null;
  let inStepEnv = false;
  let inJobEnv = false;

  for (const rawLine of lines) {
    const node = parseNode(rawLine);
    if (!node || !node.value) {
      continue;
    }

    const { value: trimmed, indent } = node;

    if (trimmed.startsWith("name:")) {
      const maybeKv = parseKeyValue(trimmed);
      if (maybeKv) {
        name = unquote(maybeKv.value);
      }
      continue;
    }

    if (trimmed === "jobs:") {
      inJobs = true;
      inJobEnv = false;
      inStepEnv = false;
      continue;
    }

    if (!inJobs) {
      if (trimmed.startsWith("on:") || trimmed.startsWith("permissions:")) {
        continue;
      }

      issues.push({
        path: "workflow",
        feature: trimmed.split(":")[0] ?? trimmed,
        reason: "Top-level field is currently ignored by parser MVP"
      });
      continue;
    }

    if (indent === 2 && trimmed.endsWith(":")) {
      currentJob = {
        id: trimmed.slice(0, -1),
        needs: [],
        env: {},
        steps: []
      };
      jobs.push(currentJob);
      currentStep = null;
      inStepEnv = false;
      inJobEnv = false;
      continue;
    }

    if (!currentJob) {
      continue;
    }

    if (indent <= 4) {
      inStepEnv = false;
      if (indent < 4) {
        inJobEnv = false;
      }
    }

    if (indent === 4 && trimmed.startsWith("needs:")) {
      const maybeKv = parseKeyValue(trimmed);
      if (maybeKv) {
        currentJob.needs = parseInlineList(maybeKv.value);
      }
      continue;
    }

    if (indent === 4 && trimmed.startsWith("env:")) {
      inJobEnv = true;
      inStepEnv = false;
      continue;
    }

    if (indent === 6 && inJobEnv && !trimmed.startsWith("- ")) {
      const maybeKv = parseKeyValue(trimmed);
      if (maybeKv?.key) {
        currentJob.env[maybeKv.key] = unquote(maybeKv.value);
      }
      continue;
    }

    if (indent === 4 && (trimmed.startsWith("working-directory:") || trimmed.startsWith("defaults:"))) {
      if (trimmed.startsWith("working-directory:")) {
        const maybeKv = parseKeyValue(trimmed);
        if (maybeKv) {
          currentJob.workingDirectory = unquote(maybeKv.value);
        }
      } else {
        issues.push({
          path: `jobs.${currentJob.id}`,
          feature: "defaults",
          reason: "Nested defaults.run.working-directory is not supported yet"
        });
      }
      continue;
    }

    if (indent === 6 && trimmed.startsWith("- name:")) {
      const maybeKv = parseKeyValue(trimmed.replace(/^-\s*/, ""));
      currentStep = {
        id: `${currentJob.id}-step-${currentJob.steps.length + 1}`,
        name: maybeKv ? unquote(maybeKv.value) : undefined,
        env: {}
      };
      currentJob.steps.push(currentStep);
      inStepEnv = false;
      continue;
    }

    if (!currentStep) {
      if (indent === 6 && trimmed.startsWith("- uses:")) {
        issues.push({
          path: `jobs.${currentJob.id}`,
          feature: "uses",
          reason: "Action steps are not supported in Phase 1 parser"
        });
      }
      continue;
    }

    if (indent === 8 && trimmed.startsWith("run:")) {
      const maybeKv = parseKeyValue(trimmed);
      if (maybeKv) {
        currentStep.run = unquote(maybeKv.value);
      }
      continue;
    }

    if (indent === 8 && trimmed.startsWith("env:")) {
      inStepEnv = true;
      inJobEnv = false;
      continue;
    }

    if (indent === 10 && inStepEnv) {
      const maybeKv = parseKeyValue(trimmed);
      if (maybeKv?.key) {
        currentStep.env[maybeKv.key] = unquote(maybeKv.value);
      }
      continue;
    }

    if (indent === 8 && trimmed.startsWith("working-directory:")) {
      const maybeKv = parseKeyValue(trimmed);
      if (maybeKv) {
        currentStep.workingDirectory = unquote(maybeKv.value);
      }
      continue;
    }

    if (indent >= 8) {
      const feature = trimmed.split(":")[0] ?? trimmed;
      issues.push({
        path: `jobs.${currentJob.id}.steps.${currentStep.id}`,
        feature,
        reason: "Step field is not supported in current parser subset"
      });
    }
  }

  return {
    workflow: { name, jobs },
    capabilityReport: {
      supported: issues.length === 0,
      issues
    }
  };
}
