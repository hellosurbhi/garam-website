#!/usr/bin/env node
// Patch (diff) coverage gate for CI.
//
// WHY this exists instead of a global coverage threshold or a hosted service
// (Codecov/Coveralls): a global threshold blocks unrelated PRs on legacy
// untested code (the admin dashboard, pending a full rewrite, see
// ENHANCEMENTS.md), and a hosted service means a new account, a new secret,
// and third-party access to source structure for a problem a short local
// script solves directly. This checks only the lines a PR actually changed,
// which is the standard "new code needs tests" enforcement (the same idea as
// Codecov's patch coverage or the diff-cover tool): a change with no test
// reads as 0% no matter how well-covered the rest of the file is, and old
// untested code never blocks a PR that does not touch it.
//
// Requires coverage/coverage-final.json (Istanbul-shaped v8 coverage,
// produced by `vitest run --coverage`) to already exist. Run
// `npm run test:coverage` before this script.

import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const THRESHOLD = 80;
const COVERAGE_FILE = "coverage/coverage-final.json";

// Only enforce on source files vitest can actually instrument. Astro files
// are compiled by Astro's own pipeline and never imported under vitest, so
// they never appear in coverage-final.json -- including them here would
// always read as 0% and fail every template-only PR for a metric that
// cannot exist for that file type.
const INCLUDE_RE = /^(src|api)\/.*\.(ts|tsx)$/;
const EXCLUDE_RE =
  /(\.test\.|\.spec\.|\/data\/|^src\/types\/|\.config\.|\/test\/setup)/;

function sh(cmd) {
  return execSync(cmd, { encoding: "utf8", maxBuffer: 1024 * 1024 * 64 });
}

// Any statement with a hit count > 0 marks every line in its range covered.
// Function declarations are included too: v8-to-istanbul (unlike
// babel-plugin-istanbul) does not give a function's own signature line a
// statementMap entry, so a called-but-single-return-statement function (e.g.
// `function wrap(...) { return {...}; }`) reads its signature line as
// "uncovered" even though fnMap/f proves it ran.
//
// WHY rescue through loc.start, not just decl (found via this PR's own gate
// run, 2026-08-27, on a real multi-line signature): `decl` only spans the
// function's name (one line), but a Prettier-wrapped multi-line parameter
// list puts the closing `): ReturnType {` on a later line than the name --
// everything between decl and loc.start is exclusively parameter-list
// syntax (statementMap can never instrument it; it isn't a statement), so
// its coverage is identical to whether the function itself ran. Stopping at
// decl.end left every multi-line signature's parameter lines permanently
// "uncovered" no matter how well-tested the function was.
export function coveredLinesFor(fileCoverage) {
  const covered = new Set();
  for (const key of Object.keys(fileCoverage.statementMap)) {
    if (fileCoverage.s[key] > 0) {
      const { start, end } = fileCoverage.statementMap[key];
      for (let line = start.line; line <= end.line; line++) covered.add(line);
    }
  }
  for (const key of Object.keys(fileCoverage.fnMap ?? {})) {
    if (fileCoverage.f[key] > 0) {
      const { decl, loc } = fileCoverage.fnMap[key];
      const endLine = Math.max(decl.end.line, loc.start.line);
      for (let line = decl.start.line; line <= endLine; line++) {
        covered.add(line);
      }
    }
  }
  return covered;
}

// Lines coverage tooling can never instrument, regardless of how well the
// surrounding code is tested: blank lines, comments, bare closing brackets,
// import declarations (hoisted, never given a statementMap entry by any
// istanbul-shaped coverage tool), and type-only declarations (erased before
// runtime). Every real patch-coverage tool (diff-cover, Codecov's patch
// check) excludes this class of line from its denominator instead of
// demanding tests that cannot possibly make them "covered".
export const UNINSTRUMENTABLE_RE =
  /^\s*($|\/\/|\/\*|\*\/|\*(?!\/)|[)}\]]+[,;]?\s*$|import\s|(export\s+)?(type|interface)\s+\w)/;

// UNINSTRUMENTABLE_RE only matches a multi-line `import { ... } from "...";`
// on its opening line (it starts with `import`). Prettier's continuation
// lines -- each named import, and the closing `} from "...";` -- don't
// start with `import` and aren't bare closing brackets alone, so the
// per-line regex misses them. They'd then count as "changed, must be
// covered" lines that no coverage tool can ever instrument (imports are
// hoisted, never given a statementMap entry), permanently failing any PR
// that adds a multi-line destructured import. Scan the whole file once to
// mark every line inside an open import statement's body.
export function importContinuationLinesFor(source) {
  const lines = new Set();
  let inImport = false;
  for (let i = 0; i < source.length; i++) {
    const line = source[i];
    if (!inImport) {
      if (/^\s*import\b.*\{[^}]*$/.test(line)) inImport = true;
      continue;
    }
    lines.add(i + 1);
    if (/\}.*from\s*["'][^"']+["']\s*;?\s*$/.test(line)) inImport = false;
  }
  return lines;
}

const TYPE_OPEN_RE = /^\s*(export\s+)?(declare\s+)?(type|interface)\s+\w/;
const REEXPORT_OPEN_RE = /^\s*export\s+(type\s+)?\{[^}]*$/;

// A type alias needs no semicolon, so it also ends where neither this line nor
// the next one asks for more.
function aliasEnds(code, source, i) {
  if (code.endsWith(";")) return true;
  if (/(=|\||&|\?|:|<|\bextends)$/.test(code)) return false;
  const next = source.slice(i + 1).find((l) => !/^\s*($|\/\/|\/\*|\*)/.test(l));
  return !/^\s*([|&?:>=]|extends\b)/.test(next ?? "");
}

// Interface bodies, type union members and re-export lists are erased or
// hoisted, so like import lists they can never have a statementMap entry.
// WHY lines are only added once the block closes: a scan that loses its place
// must not drop executable code from the gate.
export function typeOnlyLinesFor(source) {
  const lines = new Set();
  let open = null;
  for (let i = 0; i < source.length; i++) {
    // Brackets inside strings and comments do not open or close a block.
    const code = source[i]
      .replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""')
      .replace(/\/\*.*?\*\/|\/\/.*$/g, "")
      .trimEnd();
    if (!open) {
      const isInterface = /\binterface\s/.test(code);
      if (!TYPE_OPEN_RE.test(code) && !REEXPORT_OPEN_RE.test(code)) continue;
      open = {
        start: i,
        depth: 0,
        braced: false,
        closesOnBrace: isInterface || REEXPORT_OPEN_RE.test(code),
      };
    }
    // A blank or comment line never ends what the line before left open.
    if (!code.trim()) continue;
    // The arrow of a function type is not a closing angle bracket.
    for (const char of code.replaceAll("=>", "")) {
      if ("{([<".includes(char)) open.depth += 1;
      if ("})]>".includes(char)) open.depth -= 1;
      if (char === "{") open.braced = true;
    }
    const closed = open.closesOnBrace
      ? open.braced && open.depth === 0
      : open.depth === 0 && aliasEnds(code, source, i);
    if (!closed) continue;
    for (let line = open.start; line <= i; line++) lines.add(line + 1);
    open = null;
  }
  return lines;
}

// A line ending in an opener/operator (Prettier wrapped it onto the next
// line) has no statementMap entry of its own -- v8-to-istanbul attributes
// the whole multi-line declaration to the line the initializer starts on.
// If the very next line is proven covered, this line executed too; it is
// not a gap, just a mapping artifact of where the statement "starts".
const CONTINUATION_RE = /(=|[({[,]|&&|\|\||\?\?|=>)$/;

export function rescueContinuationLines(changedLines, covered, sourceLines) {
  for (const line of changedLines) {
    if (covered.has(line)) continue;
    const text = (sourceLines[line - 1] ?? "").trimEnd();
    if (CONTINUATION_RE.test(text) && covered.has(line + 1)) {
      covered.add(line);
    }
  }
}

function main() {
  // Default to origin/main for ad-hoc local runs; CI always sets this from
  // github.event.pull_request.base.sha. No silent no-base skip: a missing
  // base is a config problem to surface, not a green check that never ran.
  const baseSha = process.env.DIFF_BASE_SHA || "origin/main";
  const headSha = process.env.DIFF_HEAD_SHA || "HEAD";

  if (!existsSync(COVERAGE_FILE)) {
    console.error(
      `${COVERAGE_FILE} not found. Run "npm run test:coverage" before this script.`,
    );
    process.exit(1);
  }

  const coverage = JSON.parse(readFileSync(COVERAGE_FILE, "utf8"));

  // coverage-final.json keys are absolute paths; normalize to repo-relative
  // forward-slash paths so they match the diff parser below.
  const repoRoot = sh("git rev-parse --show-toplevel").trim();
  const coverageByRelPath = new Map();
  for (const [absPath, fileCoverage] of Object.entries(coverage)) {
    const relPath = absPath.startsWith(repoRoot)
      ? absPath.slice(repoRoot.length + 1)
      : absPath;
    coverageByRelPath.set(relPath, coveredLinesFor(fileCoverage));
  }

  // Parse a zero-context unified diff into { file -> Set<addedLineNumber> }.
  // Zero context means every emitted line is a real add/remove, so the
  // running line counter needs no special casing for unchanged context lines.
  const diff = sh(`git diff --unified=0 ${baseSha} ${headSha}`);

  const changedLines = new Map(); // relPath -> Set<number>
  let currentFile = null;
  let trackFile = false;
  let nextLine = null;

  for (const line of diff.split("\n")) {
    const fileMatch = line.match(/^\+\+\+ b\/(.+)$/);
    if (fileMatch) {
      currentFile = fileMatch[1];
      trackFile = INCLUDE_RE.test(currentFile) && !EXCLUDE_RE.test(currentFile);
      continue;
    }
    const hunkMatch = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunkMatch) {
      nextLine = Number(hunkMatch[1]);
      continue;
    }
    if (trackFile && line.startsWith("+") && !line.startsWith("+++")) {
      if (!changedLines.has(currentFile)) {
        changedLines.set(currentFile, new Set());
      }
      changedLines.get(currentFile).add(nextLine);
      nextLine++;
    }
  }

  let totalChanged = 0;
  let totalCovered = 0;
  let totalExcluded = 0;
  const uncoveredByFile = new Map();

  for (const [file, lines] of changedLines) {
    const covered = coverageByRelPath.get(file) ?? new Set();
    const source = sh(`git show ${headSha}:${file}`).split("\n");
    rescueContinuationLines(lines, covered, source);
    const importLines = importContinuationLinesFor(source);
    const typeLines = typeOnlyLinesFor(source);

    for (const lineNum of lines) {
      if (
        UNINSTRUMENTABLE_RE.test(source[lineNum - 1] ?? "") ||
        importLines.has(lineNum) ||
        typeLines.has(lineNum)
      ) {
        totalExcluded++;
        continue;
      }
      totalChanged++;
      if (covered.has(lineNum)) {
        totalCovered++;
      } else {
        if (!uncoveredByFile.has(file)) uncoveredByFile.set(file, []);
        uncoveredByFile.get(file).push(lineNum);
      }
    }
  }

  if (totalExcluded > 0) {
    console.log(
      `${totalExcluded} changed line(s) excluded (blank/comment/import/type-only/bare-bracket -- never instrumentable).`,
    );
  }

  if (totalChanged === 0) {
    console.log(
      "No coverable src/**/*.ts(x) or api/**/*.ts lines changed -- nothing to enforce.",
    );
    process.exit(0);
  }

  const pct = (totalCovered / totalChanged) * 100;
  console.log(
    `Patch coverage: ${totalCovered}/${totalChanged} changed lines covered (${pct.toFixed(1)}%)`,
  );

  if (pct < THRESHOLD) {
    console.error(
      `\nFAILED: patch coverage ${pct.toFixed(1)}% is below the ${THRESHOLD}% threshold.\n`,
    );
    console.error("Uncovered changed lines:");
    for (const [file, lines] of uncoveredByFile) {
      if (lines.length > 0)
        console.error(`  ${file}: lines ${lines.join(", ")}`);
    }
    console.error(
      "\nAdd or extend a test so these lines execute, then push again.",
    );
    process.exit(1);
  }

  console.log(`Patch coverage OK (>= ${THRESHOLD}%).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
