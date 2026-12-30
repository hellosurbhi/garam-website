import { describe, it, expect } from "vitest";

import {
  importContinuationLinesFor,
  typeOnlyLinesFor,
  UNINSTRUMENTABLE_RE,
} from "./diff-coverage.mjs";

describe("importContinuationLinesFor", () => {
  it("marks every line of a multi-line destructured import as excluded", () => {
    const source = [
      'import type { APIRoute } from "astro";',
      "import {",
      "  escapeHtml,",
      "  subjectSafe,",
      "  mixerRsvpDetails,",
      "  mixerRsvpMissed,",
      '} from "@/data/emails";',
      "",
      "export const prerender = false;",
    ];

    const lines = importContinuationLinesFor(source);

    // Line 2 ("import {") is already caught by UNINSTRUMENTABLE_RE's
    // `import\s` branch, so this function only needs to own lines 3-7.
    expect(lines).toEqual(new Set([3, 4, 5, 6, 7]));
    expect(lines.has(1)).toBe(false);
    expect(lines.has(8)).toBe(false);
    expect(lines.has(9)).toBe(false);
  });

  it("does not flag a file with only single-line imports", () => {
    const source = [
      'import { z } from "zod";',
      "",
      "export const schema = z.object({});",
    ];

    expect(importContinuationLinesFor(source)).toEqual(new Set());
  });

  it("closes the block on the line containing the closing brace and from clause", () => {
    const source = ["import {", "  a,", "  b,", '} from "./x.js";', "a(b);"];

    const lines = importContinuationLinesFor(source);
    expect(lines).toEqual(new Set([2, 3, 4]));
    expect(lines.has(5)).toBe(false);
  });
});

describe("UNINSTRUMENTABLE_RE (opening import line)", () => {
  it("matches a multi-line import's opening line", () => {
    expect(UNINSTRUMENTABLE_RE.test("import {")).toBe(true);
  });

  it("does not match a bare named-import continuation line", () => {
    expect(UNINSTRUMENTABLE_RE.test("  escapeHtml,")).toBe(false);
  });
});

describe("typeOnlyLinesFor", () => {
  const found = (source) => [...typeOnlyLinesFor(source.split("\n"))];

  it("covers every line of an interface, union and re-export list", () => {
    expect(found("export interface A {\n  b: { c: string };\n}")).toEqual([
      1, 2, 3,
    ]);
    expect(found('type A =\n  | "{"\n  | "b";')).toEqual([1, 2, 3]);
    expect(found('export {\n  a,\n  b,\n} from "./c";')).toEqual([1, 2, 3, 4]);
  });

  it("leaves the code after a declaration in the gate", () => {
    expect(found("type A = string;\nexport function b() {\n}")).toEqual([1]);
    expect(found("export function a() {\n  return 1;\n}")).toEqual([]);
  });
});

describe("typeOnlyLinesFor without semicolons", () => {
  const found = (source) => [...typeOnlyLinesFor(source.split("\n"))];

  it("stops at the end of the alias", () => {
    expect(found("type A = string\nexport const b = 1;")).toEqual([1]);
    expect(
      found("type A =\n  | string\n  // note\n  | number\nrun();"),
    ).toEqual([1, 2, 3, 4]);
  });
});

describe("typeOnlyLinesFor across generics and comments", () => {
  const found = (source) => [...typeOnlyLinesFor(source.split("\n"))];

  it("keeps a wrapped generic alias open to its last line", () => {
    expect(
      found("type A = B<\n  Option,\n  boolean,\n  () => void\n>;\nrun();"),
    ).toEqual([1, 2, 3, 4, 5]);
  });

  it("carries on past blank and comment lines", () => {
    expect(found("type A =\n// note\n\nstring;\nrun();")).toEqual([1, 2, 3, 4]);
  });
});

describe("typeOnlyLinesFor around block comments", () => {
  it("ignores brackets inside them", () => {
    const source = [
      "interface A {",
      "  /* a value",
      "     < 10 */",
      "  b: number;",
      "}",
      "const c = 2 > 1;",
    ];
    expect([...typeOnlyLinesFor(source)]).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("typeOnlyLinesFor on a .ts generic arrow", () => {
  it("still finds the declarations after it", () => {
    const source = ["const id = <T>(x: T) => x;", "type A =", "  | string;"];
    expect([...typeOnlyLinesFor(source, "a.ts")]).toEqual([2, 3]);
  });
});

describe("typeOnlyLinesFor on a shared line", () => {
  it("still excludes a line that only adds a comment", () => {
    for (const end of ["/* a */", "// b", "/* c"]) {
      const source = ["type T =", `  string; ${end}`];
      expect([...typeOnlyLinesFor(source)]).toEqual([1, 2]);
    }
  });

  it("keeps the line in the gate when code sits beside the type", () => {
    expect([...typeOnlyLinesFor(["type T =", "  string; doWork();"])]).toEqual([
      1,
    ]);
  });
});
