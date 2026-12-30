import { expect, test } from "vitest";
import { checkNodeVersion } from "../src/node-version.js";

test.each(["26.0.0", "26.15.1", "27.0.0"])("Node.js %s is accepted", (version) => {
  expect(() => checkNodeVersion(version)).not.toThrow();
});

test.each(["20.19.0", "25.9.0"])("Node.js %s is refused", (version) => {
  expect(() => checkNodeVersion(version)).toThrow(
    `AgentClinic needs Node.js 26 or newer, but this is ${version}. With nvm, run "nvm use" in the project folder.`,
  );
});
