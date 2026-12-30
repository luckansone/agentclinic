import { expect, test } from "vitest";
import { startupMessage } from "../src/app.js";

test("startup message names the app", () => {
  expect(startupMessage()).toBe("agentclinic is running");
});
