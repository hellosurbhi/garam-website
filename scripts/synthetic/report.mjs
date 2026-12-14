import { sendPagerEmail } from "../send-pager-email.mjs";
import { PRODUCTION } from "./deployment.mjs";

export function categories(gate, checks) {
  if (gate === "cancelled") return [];
  if (gate !== "success") return ["deployment"];
  const result = [];
  if (
    checks.preversionState === "superseded" ||
    checks.versionState === "superseded"
  )
    return checks.cleanup === "failure" ? ["cleanup"] : [];
  if (checks.cleanup === "failure") result.push("cleanup");
  if (checks.version === "failure") result.push("deployment");
  if (checks.setup !== "success") result.push("harness");
  else if (checks.rules !== "success") result.push("deployment");
  else if (checks.flow !== "success" && checks.version !== "failure")
    result.push("flow");
  if (checks.redirects === "failure") result.push("redirects");
  return [...new Set(result)];
}
export async function ping(url, failed, fetchImpl = fetch) {
  if (!url) throw new Error("External watchdog is not configured");
  const parsed = new URL(url);
  if (
    parsed.origin !== "https://hc-ping.com" ||
    !/^\/[a-f0-9-]{36}$/.test(parsed.pathname) ||
    parsed.search ||
    parsed.hash
  )
    throw new Error("Invalid watchdog endpoint");
  const response = await fetchImpl(`${url}${failed ? "/fail" : ""}`, {
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok || (await response.text()).trim() !== "OK")
    throw new Error("Watchdog did not accept the heartbeat");
}
export async function siteAlert(category, message, env, fetchImpl = fetch) {
  const response = await fetchImpl(`${PRODUCTION}/api/alert-failure`, {
    method: "POST",
    redirect: "error",
    signal: AbortSignal.timeout(10_000),
    headers: { "Content-Type": "application/json", Origin: PRODUCTION },
    body: JSON.stringify({
      flow: "ops",
      stage: `monitor_${category}`,
      errorMessage: message,
      pageUrl: `${PRODUCTION}/monitor/${category}`,
    }),
  });
  if (!response.ok) throw new Error(`Site alert failed (${response.status})`);
  const body = await response.json();
  if (body.ok !== true || body.suppressed)
    throw new Error("Site alert was not freshly accepted");
}
const descriptions = {
  "reporting failure":
    "The final monitoring report could not complete. Customer impact is unknown.",
  deployment:
    "The live version or database rules do not match this check. Production testing could not confirm the release.",
  harness:
    "The testing system could not run reliably. Customer impact is unknown.",
  flow: "A live signup check did not complete. Check the run for form errors or rate limiting before concluding customers are blocked.",
  cleanup:
    "Test data cleanup needs attention. Test identities remain excluded from customer counts and marketing.",
  redirects: "A live ticket redirect did not match the expected destination.",
  notification:
    "A monitoring notification channel or external watchdog failed verification.",
};
export async function report(env = process.env, fetchImpl = fetch) {
  const checks = JSON.parse(env.CHECK_OUTCOMES || "{}");
  const active = categories(env.GATE_RESULT, checks);
  if (
    env.GATE_RESULT === "cancelled" ||
    env.CHECK_RESULT === "cancelled" ||
    env.GATE_STATE === "superseded"
  )
    return;
  let notificationFailed = false;
  let repairDrilled = false;
  let drillRan = false;
  // WHY: every channel failure used to be swallowed, so a notification
  // incident that stayed open for weeks never said which channel was failing.
  // Messages only, never the error object, so no credential can reach the log.
  function noteFailure(channel, error) {
    notificationFailed = true;
    console.error(
      `[monitor] ${channel} failed: ${error instanceof Error ? error.message : "unknown error"}`,
    );
  }
  const monthly =
    env.EVENT_NAME === "schedule" &&
    env.SCHEDULE === "35 13 1 * *" &&
    env.RUN_ATTEMPT === "1";
  const drill = monthly || env.TEST_PAGER === "true";
  const headers = {
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
  };
  async function github(path, method = "GET", body) {
    if (!/^[\w.-]+\/[\w.-]+$/.test(env.GITHUB_REPOSITORY ?? ""))
      throw new Error("Invalid repository");
    const res = await fetchImpl(
      `https://api.github.com/repos/${env.GITHUB_REPOSITORY}/${path}`,
      {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(10_000),
        redirect: "error",
      },
    );
    if (!res.ok) throw new Error(`Incident tracking failed (${res.status})`);
    return res.json();
  }
  const issues = [];
  try {
    for (let page = 1; page <= 10; page++) {
      const batch = await github(`issues?state=open&per_page=100&page=${page}`);
      issues.push(...batch.filter((issue) => !issue.pull_request));
      if (batch.length < 100) break;
      if (page === 10)
        throw new Error("Incident listing exceeded its safe page limit");
    }
  } catch (error) {
    noteFailure("incident listing", error);
  }
  async function email(category, recovery = false) {
    const message = recovery
      ? `Two consecutive checks passed. The ${category} incident has recovered.`
      : descriptions[category];
    let gmail = false;
    let site = false;
    try {
      await sendPagerEmail(
        "page",
        {
          ...env,
          MONITOR_MESSAGE: message,
          MONITOR_SUBJECT: `Website monitor: ${category}${recovery ? " recovered" : " needs attention"}`,
        },
        fetchImpl,
      );
      gmail = true;
    } catch (error) {
      noteFailure("pager email", error);
    }
    // Site fallback is independent of the Gmail credential and the issue tracker.
    if (!gmail || drill) {
      try {
        await siteAlert(category, message, env, fetchImpl);
        site = true;
      } catch (error) {
        noteFailure("site alert", error);
      }
    }
    return gmail || site;
  }
  async function incident(category, failing) {
    const title = `[Monitor] ${category}`;
    const existing = issues.find((issue) => issue.title === title);
    let state = { clean: 0, run: "", accepted: false };
    if (existing) {
      try {
        state = JSON.parse(
          existing.body.match(/<!-- monitor-state:(.*?) -->/)?.[1] ?? "{}",
        );
      } catch (error) {
        noteFailure("incident state", error);
      }
    }
    if (!failing && !existing) return;
    if (state.run === env.GITHUB_RUN_ID) return;
    if (
      /^\d+$/.test(state.run ?? "") &&
      /^\d+$/.test(env.GITHUB_RUN_ID ?? "") &&
      BigInt(state.run) > BigInt(env.GITHUB_RUN_ID)
    )
      return;
    const escalate =
      category === "cleanup" && checks.cleanupEscalated && !state.escalated;
    const accepted =
      failing && (!existing || !state.accepted || escalate)
        ? await email(category)
        : Boolean(state.accepted);
    const clean = failing ? 0 : (Number(state.clean) || 0) + 1;
    const marker = `<!-- monitor-state:${JSON.stringify({ clean, run: env.GITHUB_RUN_ID, accepted, escalated: Boolean(state.escalated || escalate), drilled: category === "notification" && drillRan ? repairDrilled : Boolean(state.drilled) })} -->`;
    const body = `${descriptions[category]}\n\nRun: ${env.RUN_URL}\n\n${marker}`;
    if (existing) {
      if (clean >= 2 && accepted) await email(category, true);
      await github(`issues/${existing.number}`, "PATCH", {
        body,
        ...(clean >= 2 ? { state: "closed" } : {}),
      });
    } else
      await github("issues", "POST", {
        title,
        body,
        assignees: ["hellosurbhi"],
      });
  }
  for (const category of Object.keys(descriptions).filter(
    (key) => key !== "notification" && key !== "reporting failure",
  )) {
    try {
      const healthy =
        env.GATE_RESULT === "success" &&
        (category === "cleanup" ||
          (checks.preversionState !== "superseded" &&
            checks.versionState !== "superseded")) &&
        (category === "cleanup"
          ? checks.cleanup === "success"
          : category === "harness"
            ? checks.setup === "success"
            : category === "deployment"
              ? checks.rules === "success" && checks.version === "success"
              : category === "redirects"
                ? checks.redirects === "success" && checks.version === "success"
                : checks.flow === "success" &&
                  checks.rules === "success" &&
                  checks.version === "success");
      if (active.includes(category) || healthy)
        await incident(category, active.includes(category));
    } catch (error) {
      noteFailure("incident update", error);
    }
  }
  // WHY once per incident: the repair drill used to run on every run while the
  // incident was open, and its own site heartbeat was then deduped for an hour
  // by /api/alert-failure, which failed the drill, which kept the incident open
  // (stuck Nov 16 to Dec 14, a test email on every push and schedule). Each
  // drill records its own result in the incident marker (a failed drill clears
  // an earlier success so the next run retries); runs that skip the drill keep
  // the stored result, and clean runs then close the incident.
  const notificationIssue = issues.find(
    (issue) => issue.title === "[Monitor] notification",
  );
  let drilledBefore = false;
  try {
    drilledBefore = Boolean(
      JSON.parse(
        notificationIssue?.body?.match(/<!-- monitor-state:(.*?) -->/)?.[1] ??
          "{}",
      ).drilled,
    );
  } catch {
    // Unreadable marker: treat as not yet drilled so the channels get verified.
  }
  const repairingNotifications = Boolean(notificationIssue) && !drilledBefore;
  if (drill || repairingNotifications) {
    drillRan = true;
    let gmail = false;
    let site = false;
    try {
      await sendPagerEmail("test", env, fetchImpl);
      gmail = true;
    } catch (error) {
      noteFailure("drill pager email", error);
    }
    try {
      await siteAlert(
        "heartbeat",
        `Monthly alarm check, nothing is wrong (run ${env.GITHUB_RUN_ID}). Receipt must be checked separately.`,
        env,
        fetchImpl,
      );
      site = true;
    } catch (error) {
      noteFailure("drill site alert", error);
    }
    repairDrilled = gmail && site;
    if (monthly && gmail && site && env.MONTHLY_WATCHDOG_URL) {
      try {
        await ping(env.MONTHLY_WATCHDOG_URL, false, fetchImpl);
      } catch (error) {
        noteFailure("monthly watchdog", error);
      }
    }
  }
  // WHY: the external watchdog (hc-ping.com) is optional. It used to be
  // required, so a repo without the two secrets raised a permanent
  // "[Monitor] notification" incident on every run, which buried real alerts.
  // Real failures still email and open issues above; a watchdog only adds
  // detection of the monitor itself going silent. Without one that silent-stop
  // case is undetected. A configured watchdog that rejects a ping still fails
  // loudly below.
  if (env.EVENT_NAME === "schedule" && env.WATCHDOG_URL) {
    try {
      await ping(
        env.WATCHDOG_URL,
        notificationFailed || active.includes("harness"),
        fetchImpl,
      );
    } catch (error) {
      noteFailure("watchdog", error);
    }
  }
  try {
    await incident("notification", notificationFailed);
  } catch (error) {
    noteFailure("notification incident", error);
  }
  if (!notificationFailed) await incident("reporting failure", false);
  if (notificationFailed)
    throw new Error(
      "Notification verification incomplete; inspect the incident and external watchdog",
    );
}
if (process.argv[1]?.endsWith("synthetic/report.mjs")) {
  try {
    await report();
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "Monitor reporting failed",
    );
    process.exitCode = 1;
  }
}
