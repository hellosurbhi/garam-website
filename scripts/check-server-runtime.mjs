import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { checkRedisHealth } from "./check-redis-health.mjs";

const script = fileURLToPath(import.meta.url);

if (process.argv[2] === "--worker") {
  const artifact = process.argv[3];
  const { routes, ticketLinks, partnerLinks, requireRedisHealth } = JSON.parse(
    readFileSync(0, "utf8"),
  );
  const config = JSON.parse(
    readFileSync(join(artifact, ".vc-config.json"), "utf8"),
  );

  // WHY: exercise the real packaged handler without submitting data to vendors,
  // analytics or customer services. Only the explicit Redis PING may use the network.
  // Astro can inline build-time configuration,
  // so clearing the child environment alone does not prevent external calls.
  const networkAttempts = [];
  const realFetch = globalThis.fetch.bind(globalThis);
  let redisConnection;
  let redisCalls = 0;
  let redisFixtureError;
  let denyRedisRequests = false;
  globalThis.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input);
    // The adapter fetches the static error page from Vercel after a 404.
    // Supply that asset locally rather than starting a second HTTP server.
    if (url.href === "https://localhost/404.html") {
      return new Response("Not found", { status: 404 });
    }
    // WHY return a local response instead of throwing: thrown fetch errors
    // trigger Redis retries and misleading timeout logs. The allow/deny fixtures
    // preserve the no-network intent of PR #332 while checking HTTP 429 as well.
    // Model the sliding-window Redis response locally. The package check must
    // verify allow/deny handling without contacting the production database.
    if (url.hostname.endsWith(".upstash.io") && url.pathname === "/pipeline") {
      redisCalls++;
      redisConnection ??= {
        url: url.origin,
        authorization: new Headers(
          init?.headers ??
            (input instanceof Request ? input.headers : undefined),
        ).get("authorization"),
      };
      try {
        const commands =
          input instanceof Request ? await input.json() : JSON.parse(init.body);
        assert.ok(Array.isArray(commands) && commands.length > 0);
        const results = commands.map((command) => {
          assert.ok(Array.isArray(command) && command.length >= 4);
          assert.ok(
            ["evalsha", "eval"].includes(String(command[0]).toLowerCase()),
            "Unexpected Redis command in runtime smoke check",
          );
          const limit = Number(command[3 + Number(command[2])]);
          assert.ok(Number.isFinite(limit) && limit > 0);
          return { result: [denyRedisRequests ? -1 : limit - 1, limit] };
        });
        return Response.json(results);
      } catch {
        // Keep errors outside the SDK fetch retry loop and never print request bodies.
        redisFixtureError ??= new Error(
          "Unexpected Redis command or malformed body in runtime smoke check",
        );
        return Response.json([{ result: [0, 1] }]);
      }
    }
    networkAttempts.push(`${url.origin}${url.pathname}`);
    throw new Error("Runtime smoke checks must not call external services");
  };
  const { default: handler } = await import(
    pathToFileURL(join(artifact, config.handler)).href
  );
  assert.equal(typeof handler.fetch, "function");
  const request = async (path, init = {}) => {
    const headers = new Headers(init.headers);
    // Use the existing bot exclusion so smoke clicks do not count as sales intent.
    headers.set("user-agent", "Googlebot (packaged runtime smoke test)");
    const response = await handler.fetch(
      new Request(`https://garammasaladating.com${path}`, { ...init, headers }),
    );
    if (redisFixtureError) throw redisFixtureError;
    return response;
  };

  // OPTIONS loads each API module without executing a submission or cron.
  for (const route of routes) {
    const response = await request(route, { method: "OPTIONS" });
    assert.equal(response.status, 404, `API module failed to load: ${route}`);
  }

  for (const [header, expected] of [
    ["Chicago", "Chicago"],
    ["New%20York%20City", "New York City"],
    ["S%C3%A3o%20Paulo", "São Paulo"],
    ["New York City", "New York City"],
    ["City%2520Name", "City%20Name"],
    ["%E0%A4%A", undefined],
    ["%", undefined],
    ["", undefined],
    [undefined, undefined],
  ]) {
    const headers = new Headers({ "x-vercel-ip-country": "US" });
    if (header !== undefined) headers.set("x-vercel-ip-city", header);
    const geo = await request("/api/geo", { headers });
    assert.equal(geo.status, 200);
    const data = await geo.json();
    assert.equal(data.city, expected, `Geo city decoding failed for ${header}`);
    assert.equal(data.country, "US");
  }

  const unknown = await request("/api/go/runtime-smoke-missing-event");
  assert.equal(unknown.status, 404);
  for (const href of ticketLinks) {
    const response = await request(`${href}?utm_source=runtime-smoke`);
    assert.equal(response.status, 302, `Ticket redirect failed: ${href}`);
    const destination = new URL(response.headers.get("location"));
    assert.equal(destination.protocol, "https:");
    assert.notEqual(destination.hostname, "garammasaladating.com");
    // Our own shows carry aff=garamsite plus the visitor's labels. Partner
    // links carry neither.
    const own = !partnerLinks.includes(href);
    assert.equal(
      destination.searchParams.get("aff") === "garamsite",
      own,
      `Wrong aff label on ${href}`,
    );
    assert.equal(
      destination.searchParams.get("utm_source") === "runtime-smoke",
      own,
      `Wrong visitor labels on ${href}`,
    );
  }

  const lead = await request("/api/capture-lead", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
  });
  assert.equal(lead.status, 400);
  assert.equal((await lead.json()).error, "Valid email required");
  for (const path of ["/api/notify-application", "/api/alert-failure"]) {
    const response = await request(path, {
      method: "POST",
      headers: {
        origin: "https://runtime-smoke.invalid",
        "content-type": "application/json",
      },
      body: "{}",
    });
    assert.equal(response.status, 403, `Origin guard failed: ${path}`);
    assert.equal((await response.json()).error, "Forbidden");
  }
  if (redisCalls > 0) {
    denyRedisRequests = true;
    const limited = await request("/api/capture-lead", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-real-ip": "192.0.2.123",
      },
      body: "{}",
    });
    assert.equal(
      limited.status,
      429,
      "Configured Redis denial must enforce rate limits",
    );
    console.log(
      "Rate-limit integration passed with local Redis fixtures (allow and deny). Connectivity is verified by the separate read-only PING below.",
    );
  }
  if (redisFixtureError) throw redisFixtureError;
  assert.deepEqual(networkAttempts, []);
  await checkRedisHealth(redisConnection, {
    fetch: realFetch,
    required: requireRedisHealth,
  });
  console.log(
    `Packaged server passed: ${routes.length} API modules, ${ticketLinks.length} ticket redirects, geo and form guards.`,
  );
} else {
  const artifact = resolve(
    process.argv[2] ?? ".vercel/output/functions/_render.func",
  );
  const apiRoot = "src/pages/api";
  const routes = readdirSync(apiRoot, { recursive: true })
    .filter((file) => file.endsWith(".ts"))
    .map(
      (file) =>
        `/api/${file.replace(/\.ts$/, "").replace(/\[[^\]]+\]/g, "runtime-smoke")}`,
    );
  assert.ok(routes.length > 0, "No API routes found");
  const tickets = readFileSync(
    ".vercel/output/static/tickets/index.html",
    "utf8",
  );
  // WHY: asserting ticketLinks.length > 0 would fail every deploy while no
  // show is on sale. Instead, each purchasable card (exact class, so sold-out
  // and presale-notify cards are excluded) must yield one tracked redirect
  // anchor, so a template change that drops or reroutes links fails here.
  const purchasableCards = [
    ...tickets.matchAll(/class="ticket-card ticket-card--live"/g),
  ].length;
  const anchors = [
    ...tickets.matchAll(/<a\b[^>]*\bdata-go-ticket\b[^>]*>/g),
  ].map(([anchor]) => ({
    href: anchor.match(/\bhref="([^"]+)"/)?.[1] ?? "",
    // The page marks partner shows from the event data, so ownership is known
    // without trusting the redirect being checked.
    partner: /\bdata-no-utm-forward="true"/.test(anchor),
  }));
  const ticketLinks = [...new Set(anchors.map((anchor) => anchor.href))];
  const partnerLinks = anchors.filter((a) => a.partner).map((a) => a.href);
  assert.equal(
    ticketLinks.length,
    purchasableCards,
    `Expected one ticket redirect per purchasable card on /tickets, found ${ticketLinks.length} for ${purchasableCards}`,
  );
  for (const link of ticketLinks) {
    assert.match(link, /^\/api\/go\/[^/?]+$/, `Unexpected ticket href ${link}`);
  }
  if (ticketLinks.length === 0) {
    process.stdout.write("No shows on sale: no ticket redirects to probe.\n");
  }
  // WHY: loading the artifact inside the checkout can silently resolve missing
  // dependencies from the development node_modules and hide deployment failures.
  const isolated = mkdtempSync(join(tmpdir(), "gmd-server-runtime-"));
  try {
    cpSync(artifact, isolated, { recursive: true, dereference: true });
    const child = spawnSync(process.execPath, [script, "--worker", isolated], {
      cwd: isolated,
      env: { NODE_ENV: "production" },
      input: JSON.stringify({
        routes,
        ticketLinks,
        partnerLinks,
        requireRedisHealth: process.env.VERCEL_ENV === "production",
      }),
      encoding: "utf8",
      timeout: 30_000,
      maxBuffer: 2 * 1024 * 1024,
    });
    if (child.stdout) process.stdout.write(child.stdout);
    if (child.stderr) process.stderr.write(child.stderr);
    if (child.error) throw child.error;
    assert.equal(child.status, 0, "Packaged server runtime check failed");
  } finally {
    rmSync(isolated, { recursive: true, force: true });
  }
}
