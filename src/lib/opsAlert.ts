import { sendMail } from "@/lib/zohoMailer";
import { escapeHtml } from "@/data/emails";
import { readTrimmedEnv } from "@/lib/env";
import { fsAdd } from "@/lib/firestoreRest";

/**
 * Server-side real-time paging for critical failures.
 *
 * Any money-path breakage (a lost lead, a failed waiver write, a dropped
 * cal.com booking, an admin email that never sent) must page the producer
 * the moment it happens; server logs and weekly analytics digests both
 * proved too slow during the July 2026 apply outage.
 *
 * Channels: email to NOTIFICATION_EMAIL (primary) and, when
 * ALERT_WEBHOOK_URL is set, an ntfy-style push POST (Title/Priority headers,
 * plain-text body) so email is not a single point of failure. The push body is
 * treated as public: no context entries, and email addresses inside the error
 * message are redacted. alertOps never throws and never blocks the caller's
 * response semantics.
 */
export type AlertFlow = "apply" | "waiver" | "portal" | "lead" | "ops";

/** Bound on the error text sent over either channel. */
const MAX_ERROR_CHARS = 2000;

export interface OpsAlertReport {
  flow: AlertFlow;
  /** Where in the flow it failed, e.g. "submit", "firestore_write", "receipt_email". */
  stage: string;
  /** The raw error text, verbatim. Never replaced with a canned sentence. */
  errorMessage: string;
  /** Who to contact to recover the applicant: name, email, phone, instagram, doc ids. */
  context?: Record<string, string | undefined>;
  /**
   * What the failure looked like: failing field, every field's length, photo
   * count and sizes, what was saved anyway. Plain facts, never secrets.
   */
  details?: Record<string, string | undefined>;
  /** Low-signal diagnostics (browser, page URL), rendered last and small. */
  footer?: Record<string, string | undefined>;
}

function entries(
  record: Record<string, string | undefined> | undefined,
): [string, string][] {
  return Object.entries(record ?? {}).filter(
    (entry): entry is [string, string] => Boolean(entry[1]?.trim()),
  );
}

const FLOW_LABEL: Record<AlertFlow, string> = {
  apply: "APPLY",
  waiver: "WAIVER",
  portal: "PORTAL",
  lead: "LEAD",
  ops: "OPS",
};

/**
 * Subject that names the real cause so one glance at the inbox says what
 * broke, e.g. `APPLY FAILED: photo_put: HTTP 403: SignatureDoesNotMatch`.
 * Built from the stage plus the first line of the raw error, never a fixed
 * phrase.
 */
export function buildAlertSubject(report: OpsAlertReport): string {
  const firstLine = report.errorMessage.split("\n")[0].trim();
  const reason = `${report.stage}: ${firstLine || "no error text captured"}`;
  return `${FLOW_LABEL[report.flow]} FAILED: ${reason}`.slice(0, 200);
}

export function buildAlertText(report: OpsAlertReport): string {
  const section = (title: string, rows: [string, string][]) =>
    rows.length > 0
      ? ["", title, ...rows.map(([key, value]) => `  ${key}: ${value}`)]
      : [];
  return [
    buildAlertSubject(report),
    ...section("WHO TO CONTACT", entries(report.context)),
    "",
    `STAGE: ${report.flow}/${report.stage}`,
    "",
    "ERROR (verbatim):",
    report.errorMessage,
    ...section("WHAT WE KNOW", entries(report.details)),
    ...section("DIAGNOSTICS", entries(report.footer)),
  ].join("\n");
}

function buildAlertHtml(report: OpsAlertReport): string {
  const table = (title: string, rows: [string, string][], small = false) =>
    rows.length === 0
      ? ""
      : `<h3 style="margin:20px 0 6px;font-size:${small ? 12 : 14}px;color:${small ? "#6b6b6b" : "#1A1A1A"};">${escapeHtml(title)}</h3>
    <table style="border-collapse:collapse;font-size:${small ? 12 : 14}px;">${rows
      .map(
        ([key, value]) =>
          `<tr><td style="padding:4px 12px 4px 0;font-weight:600;white-space:nowrap;vertical-align:top;">${escapeHtml(key)}</td><td style="padding:4px 0;word-break:break-word;">${escapeHtml(value)}</td></tr>`,
      )
      .join("")}</table>`;

  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:640px;margin:0 auto;padding:20px;">
    <h2 style="color:#DC2626;margin:0 0 12px;font-size:18px;">${escapeHtml(buildAlertSubject(report))}</h2>
    ${table("Who to contact", entries(report.context))}
    <h3 style="margin:20px 0 6px;font-size:14px;">Error (verbatim)</h3>
    <p style="margin:0;padding:12px;background:#fef2f2;border-radius:8px;color:#7f1d1d;white-space:pre-wrap;word-break:break-word;">${escapeHtml(report.errorMessage)}</p>
    ${table("What we know", entries(report.details))}
    ${table("Diagnostics", entries(report.footer), true)}
  </div>`;
}

// An ntfy topic URL is a bearer secret at best: anyone who learns it can
// subscribe, so the webhook body is treated as public. Error messages are free
// text and routinely name the person the operation was for, e.g. the cron
// summaries in src/pages/api/cron/*.ts read "post-show email to
// priya@example.com: SMTP 535". Addresses are stripped at this sink rather
// than at each caller so no future caller can reintroduce the leak; the
// unredacted message still reaches the producer through the email path.
//
// WHY this pattern describes no address grammar at all: the redactor has to
// cover every address the app LETS IN, not every address that is well formed.
// The apply form and the capture-lead API accept
// `[^\s@]+@[^\s@]+\.[^\s@]+` (src/utils/validateEmail.ts; native validation is
// off, and Firestore rules only bound the length), so `priya!@example.com` and
// `priya@exa..mple.com` both reach a cron failure summary. Two earlier passes
// tried to cover that by restating the validator's grammar here, and both
// restatements came out narrower than the thing they claimed to mirror: a
// `[\w.+-]` local part never matched the first, then a
// `[^\s@.]+(?:\.[^\s@.]+)+` domain never matched the second. A half the pattern
// cannot match is not a partial redaction, it is the whole address published,
// local part and domain together.
//
// So this states none of the grammar. A local part is any run of non-space,
// non-`@` characters, the domain is the same run (and so is every further
// `@`-joined run after it, for the adjacency reason below), and the one thing
// the validator additionally requires (a dot in the domain) is dropped rather
// than copied. That makes the redactor a superset of the front door by
// construction instead of by resemblance: there is no rule left here to fall
// behind a loosened validator, short of the validator accepting whitespace
// inside an address. test/ops-alert.test.ts asserts that superset relation over
// the grammar rather than over a table of remembered addresses, and over how
// two addresses compose, so a widened front door fails the suite instead of
// shipping a leak.
//
// The cost is deliberate over-redaction of non-address text shaped like one (a
// versioned package spec such as `pkg@1.2.3`, a Firefox stack frame such as
// `handler@https://site/app.js:1:2`), which is the safe direction: the
// unredacted text is one click away on the alert email.
//
// WHY the `@`-joined run REPEATS instead of stopping after one pair: the runs
// are greedy and cannot match `@`, so a single-pair pattern eats the separator
// AND the next address's local part before it stops. On `a@b.co,c@d.co` it
// matches `a@b.co,c` and leaves `@d.co` standing in the public body: the second
// address is not redacted, it is merely beheaded, and its domain still names
// the person on a personal address. Adjacency is not hypothetical here. The
// cron summaries join their own failure lines with "\n", but each line embeds a
// caught exception's message, and SMTP and transport errors list rejected
// recipients comma-separated with no space ("Invalid recipients:
// a@b.co,c@d.co"). Repeating the group redacts a whole `@`-joined chain as one
// unit, which is the same safe direction as the rest of this pattern.
//
// Every run is separated from the next by a literal `@` that no run can match,
// so no two parts of the pattern can ever match the same characters and the
// repetition adds no ambiguity: where each run ends is forced by the input. An
// ambiguous pair (`[^\s@]*\.[^\s@]*`) backtracks quadratically on a long run
// that never matches, and this runs on caught-exception text.
const EMAIL_ADDRESS = /[^\s@]+(?:@[^\s@]+)+/g;

export function redactEmails(text: string): string {
  return text.replace(EMAIL_ADDRESS, "[email redacted]");
}

/**
 * Ceiling on the text handed to the redactor. Generous multiple of the output
 * bound so nothing that could survive to the body is dropped first, but finite:
 * `errorMessage` is whatever a caught exception carried, so it is not otherwise
 * bounded before this point.
 */
const MAX_REDACTION_INPUT_CHARS = MAX_ERROR_CHARS * 4;

function boundRedactionInput(text: string): string {
  if (text.length <= MAX_REDACTION_INPUT_CHARS) return text;
  // Drop the token the cut landed inside. A cut before the `@` leaves a bare
  // "priya" that no address pattern can find, and publishing that still names
  // the applicant.
  return text.slice(0, MAX_REDACTION_INPUT_CHARS).replace(/\S+$/, "");
}

/**
 * Webhook body for `report`, redacted then bounded (never the reverse: a cut
 * that lands inside an address, which the 2000-char cron summaries make a real
 * case, would otherwise leave a fragment with no `@` left in it, which no
 * address pattern can find and which still names the applicant).
 */
export function buildWebhookBody(report: OpsAlertReport): string {
  const message = redactEmails(boundRedactionInput(report.errorMessage)).slice(
    0,
    MAX_ERROR_CHARS,
  );
  return `${buildAlertSubject({ ...report, errorMessage: message })}\n\n${message}\n\nFull details in the alert email.`;
}

async function pushWebhook(report: OpsAlertReport): Promise<void> {
  const url = readTrimmedEnv(import.meta.env.ALERT_WEBHOOK_URL);
  if (!url) return;
  // WHY: the webhook body carries flow/stage plus a redacted error only, never
  // the context entries. Context can hold applicant PII (name, email, phone);
  // the full context still reaches the producer through the email path. The 5s
  // deadline keeps a stalled webhook host from delaying every failure response
  // that awaits alertOps.
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Title: buildAlertSubject({
        ...report,
        errorMessage: redactEmails(report.errorMessage),
      }),
      Priority: "urgent",
      Tags: "rotating_light",
    },
    body: buildWebhookBody(report),
    signal: AbortSignal.timeout(5000),
  });
  // WHY: fetch resolves on a 4xx or 5xx, so without this a rejected push counted
  // as delivered and alertOps could report a page that never reached anyone.
  if (!res.ok) throw new Error(`alert webhook responded HTTP ${res.status}`);
}

/**
 * Address-free summary of why a channel failed: the error name plus the
 * transport fields nodemailer and fetch set (code, command, responseCode).
 */
const SAFE_CHANNEL_MESSAGE =
  /^(ZOHO_SMTP_USER and ZOHO_SMTP_PASS are required|alert webhook responded HTTP \d{3})$/;

export function describeChannelError(reason: unknown): string {
  if (!(reason instanceof Error)) return "non-error rejection";
  const fields = reason as Error & {
    code?: unknown;
    command?: unknown;
    responseCode?: unknown;
  };
  // WHY an allowlist of messages: these two failures are plain Errors with no
  // transport fields, so without their text the log says only "Error". Both
  // messages are constants we wrote, so they hold no address. Any other message
  // (SMTP errors list recipients) stays out of the log.
  const safeMessage = SAFE_CHANNEL_MESSAGE.test(reason.message)
    ? reason.message
    : undefined;
  return [
    reason.name,
    ...(safeMessage ? [`message=${safeMessage}`] : []),
    ...(["code", "command", "responseCode"] as const).flatMap((key) =>
      typeof fields[key] === "string" || typeof fields[key] === "number"
        ? [`${key}=${String(fields[key])}`]
        : [],
    ),
  ].join(" ");
}

/** How long a finished alert waits for its incident record before returning. */
const INCIDENT_RECORD_WAIT_MS = 2000;

/**
 * Page the producer. Never throws; safe to call from any catch block.
 *
 * Returns whether at least one CONFIGURED channel actually delivered, so
 * callers holding a dedupe claim (alert-failure.ts) can release it when the
 * page never went out. An unconfigured channel never counts as delivered.
 */
export async function alertOps(rawReport: OpsAlertReport): Promise<boolean> {
  // Central bound: callers used to slice(0, 2000) by hand, inconsistently.
  const report: OpsAlertReport = {
    ...rawReport,
    errorMessage: rawReport.errorMessage.slice(0, MAX_ERROR_CHARS),
  };
  const notificationEmail = readTrimmedEnv(import.meta.env.NOTIFICATION_EMAIL);
  const webhookConfigured = Boolean(
    readTrimmedEnv(import.meta.env.ALERT_WEBHOOK_URL),
  );
  // WHY started first but awaited last: the digest counts problems from this
  // collection, so an alert that fails to email still shows up the next
  // morning. But a slow Firestore must never delay the page itself, so the
  // write runs alongside the channels and is only awaited, bounded and
  // best-effort, after delivery is settled.
  const persisted = fsAdd("incidents", {
    flow: report.flow,
    stage: report.stage,
    subject: buildAlertSubject(report),
    errorMessage: report.errorMessage,
    createdAt: new Date(),
  }).catch((error: unknown) => {
    console.error("[ops-alert] incident record failed:", error);
  });
  const [mailResult, webhookResult] = await Promise.allSettled([
    notificationEmail
      ? sendMail({
          to: notificationEmail,
          subject: buildAlertSubject(report),
          text: buildAlertText(report),
          html: buildAlertHtml(report),
        })
      : Promise.resolve(),
    // The raw message, not the bounded one: buildWebhookBody redacts before it
    // truncates.
    pushWebhook(rawReport),
  ]);
  // WHY log why a channel failed: allSettled swallows the rejection, so a dead
  // mail channel only ever surfaced as "delivery failed on every channel" with
  // no cause (the monitor's drill 503 on 2026-12-15 could not be diagnosed from
  // the logs). Only the error name and transport codes are logged, never the
  // message: SMTP errors list recipient addresses, and logs are not a place for
  // applicant or producer contact details.
  for (const [channel, result] of [
    ["email", mailResult],
    ["webhook", webhookResult],
  ] as const) {
    if (result.status === "rejected") {
      console.error(
        `[ops-alert] ${channel} channel failed: ${describeChannelError(result.reason)}`,
      );
    }
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([
    persisted,
    new Promise<void>((resolve) => {
      timer = setTimeout(resolve, INCIDENT_RECORD_WAIT_MS);
    }),
  ]);
  clearTimeout(timer);
  return (
    (Boolean(notificationEmail) && mailResult.status === "fulfilled") ||
    (webhookConfigured && webhookResult.status === "fulfilled")
  );
}
