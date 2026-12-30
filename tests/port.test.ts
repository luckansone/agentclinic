import { expect, test } from "vitest";
import { readPort } from "../src/port.js";

test("the port is 3000 when PORT is not set", () => {
  expect(readPort(undefined)).toBe(3000);
});

test.each([
  ["8080", 8080],
  ["1", 1],
  ["65535", 65535],
])("PORT=%s is accepted", (value, port) => {
  expect(readPort(value)).toBe(port);
});

test.each(["", "abc", "80.5", "-1", "0", "65536"])(
  'PORT="%s" is refused with a message naming PORT and the value',
  (value) => {
    expect(() => readPort(value)).toThrow(
      `PORT must be a whole number from 1 to 65535, but it is "${value}".`,
    );
  },
);
