import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";

interface ExceptionEvent {
  event: string;
  properties: { $exception_list: { value: string }[] };
}

type Init = [string, { before_send: (e: ExceptionEvent) => unknown }];

function loadTracker() {
  const listeners: Record<string, (e: object) => void> = {};
  const script = { parentNode: { insertBefore: () => undefined } };
  const sandbox: Record<string, unknown> = {
    location: { pathname: "/", hostname: "garammasaladating.com", href: "" },
    document: {
      createElement: () => ({}),
      getElementsByTagName: () => [script],
    },
    addEventListener: (name: string, fn: (e: object) => void) => {
      listeners[name] = fn;
    },
    requestIdleCallback: (fn: () => void) => fn(),
  };
  sandbox.window = sandbox;
  runInNewContext(readFileSync("public/js/posthog.js", "utf8"), sandbox);
  const posthog = sandbox.posthog as unknown[][] & { _i: Init[] };
  return { listeners, posthog, options: posthog._i[0][1] };
}

const exception = (value: string): ExceptionEvent => ({
  event: "$exception",
  properties: { $exception_list: [{ value }] },
});

describe("posthog error filter", () => {
  it.each([
    "ResizeObserver loop completed with undelivered notifications.",
    "ResizeObserver loop limit exceeded",
  ])("keeps '%s' out of site errors", (message) => {
    const { listeners, posthog, options } = loadTracker();
    listeners.error({ message });
    expect(posthog.map((call) => call[1])).toContain("third_party_error");
    expect(posthog.map((call) => call[1])).not.toContain("client_error");
    expect(options.before_send(exception(message))).toBeNull();
  });

  it("still reports a real error", () => {
    const { listeners, posthog, options } = loadTracker();
    listeners.error({ message: "x is not a function" });
    expect(posthog.map((call) => call[1])).toContain("client_error");
    const event = exception("x is not a function");
    expect(options.before_send(event)).toBe(event);
  });
});
