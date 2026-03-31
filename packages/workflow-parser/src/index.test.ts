import { describe, expect, it } from "bun:test";
import { parseWorkflowFromFile } from "./index";

describe("parseWorkflowFromFile", () => {
  it("parses a basic workflow", async () => {
    const workflow = await parseWorkflowFromFile("examples/workflows/node-test.yml");

    expect(workflow.name).toBe("Node CI Example");
    expect(workflow.jobs.length).toBe(1);
    expect(workflow.jobs[0]?.steps.length).toBe(2);
  });
});
