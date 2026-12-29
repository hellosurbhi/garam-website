import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
const workflow = readFileSync(
  ".github/workflows/prune-vercel-deployments.yml",
  "utf8",
);
const triggers = workflow.match(/^on:\n([\s\S]*?)\npermissions:/m)[1];
describe("deployment cleanup trigger", () => {
  it("runs hourly and on manual start", () => {
    expect(triggers).toContain("schedule:");
    expect(triggers).toContain("workflow_dispatch:");
  });
  // WHY: any Vercel status or deployment_status trigger fires for every PR
  // preview build, leaving a meaningless skipped check on each PR.
  it("never listens to Vercel status events, so PRs show no skipped check", () => {
    expect(triggers).not.toMatch(/^\s*status:/m);
    expect(triggers).not.toContain("deployment_status");
  });
});
