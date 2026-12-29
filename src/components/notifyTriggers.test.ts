import { readFileSync } from "node:fs";
import { globSync } from "node:fs";
import { describe, expect, it } from "vitest";

// WHY: NotifyModal.astro opens from one document-level click handler with no
// Enter/Space keydown fallback. That is only keyboard accessible while every
// [data-notify-city] trigger is a native <button>, so a div or span trigger
// would silently lock keyboard and screen-reader users out of the signup.
const files = globSync("src/components/**/*.astro");

describe("Notify Me triggers", () => {
  it("finds the triggers it is guarding", () => {
    const count = files
      .map((file) => readFileSync(file, "utf8"))
      .reduce(
        (n, src) => n + (src.match(/\sdata-notify-city=/g)?.length ?? 0),
        0,
      );
    expect(count).toBeGreaterThan(0);
  });

  it("makes every data-notify-city trigger a native button", () => {
    const offenders: string[] = [];
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      for (const tag of src.matchAll(/<(\w+)\b[^<>]*?\sdata-notify-city=/gs)) {
        if (tag[1] !== "button") offenders.push(`${file}: <${tag[1]}>`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
