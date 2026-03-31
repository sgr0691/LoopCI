import { describe, expect, it } from "bun:test";
import { parseWorkflowFromFile, parseWorkflowWithReportFromFile } from "./index";

describe("parseWorkflowFromFile", () => {
  it("parses a basic workflow", async () => {
    const workflow = await parseWorkflowFromFile("examples/workflows/node-test.yml");

    expect(workflow.name).toBe("Node CI Example");
    expect(workflow.jobs.length).toBe(1);
    expect(workflow.jobs[0]?.steps.length).toBe(2);
    expect(workflow.jobs[0]?.steps[0]?.run).toBe("bun install");
  });

  it("parses env, needs and working directory with capability report", async () => {
    const result = await parseWorkflowWithReportFromFile(
      "examples/workflows/phase1-supported.yml"
    );

    const testJob = result.workflow.jobs.find((job) => job.id === "test");

    expect(testJob?.needs).toEqual(["build"]);
    expect(testJob?.env).toEqual({ NODE_ENV: "test" });
    expect(testJob?.workingDirectory).toBe("apps/web");
    expect(testJob?.steps[0]?.env).toEqual({ FOO: "bar" });
    expect(testJob?.steps[0]?.workingDirectory).toBe("apps/web");
    expect(result.capabilityReport.supported).toBe(true);
  });

  it("captures unsupported features in capability report", async () => {
    const result = await parseWorkflowWithReportFromFile(
      "examples/workflows/phase1-unsupported.yml"
    );

    expect(result.capabilityReport.supported).toBe(false);
    expect(result.capabilityReport.issues.length).toBeGreaterThan(0);
    expect(result.capabilityReport.issues[0]?.feature).toBeDefined();
  });
});
