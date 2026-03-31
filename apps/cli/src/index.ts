#!/usr/bin/env bun
import { parseWorkflowFromFile } from "../../../packages/workflow-parser/src/index";

const [, , command = "help", arg] = process.argv;

async function main() {
  if (command === "help") {
    console.log(`LoopCI CLI (Phase 0 scaffold)\n\nCommands:\n  loopci run <workflow-file>\n  loopci watch\n  loopci inspect <run-id>\n  loopci retry <step-id>\n  loopci explain <step-id>`);
    return;
  }

  if (command === "run") {
    if (!arg) {
      console.error("Missing workflow path. Usage: loopci run <workflow-file>");
      process.exitCode = 1;
      return;
    }

    const workflow = await parseWorkflowFromFile(arg);
    console.log(`Loaded workflow '${workflow.name}' with ${workflow.jobs.length} job(s).`);
    return;
  }

  console.log(`'${command}' is scaffolded but not implemented yet.`);
}

main().catch((error) => {
  console.error("CLI failed:", error);
  process.exit(1);
});
