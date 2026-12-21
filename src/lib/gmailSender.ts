import nodemailer from "nodemailer";
import type { MailOptions } from "@/lib/zohoMailer";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SEND_URL = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";
const FETCH_TIMEOUT_MS = 10_000;
// Refresh a minute early so a token never expires between the check and the send.
const EXPIRY_SKEW_MS = 60_000;

let cachedToken: { value: string; expiresAt: number } | null = null;

export function resetGmailTokenCache(): void {
  cachedToken = null;
}

function getGmailConfig() {
  const user = import.meta.env.GMAIL_USER;
  const clientId = import.meta.env.GMAIL_CLIENT_ID;
  const clientSecret = import.meta.env.GMAIL_CLIENT_SECRET;
  const refreshToken = import.meta.env.GMAIL_REFRESH_TOKEN;

  if (!user || !clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "GMAIL_USER, GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET and GMAIL_REFRESH_TOKEN are required",
    );
  }

  return { user, clientId, clientSecret, refreshToken };
}

async function readJsonSafe(res: Response): Promise<Record<string, unknown>> {
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

// Google returns either {error, error_description} (OAuth) or
// {error: {message}} (API). Only these fields are surfaced, so the request
// body (refresh token, client secret) can never leak into an error message.
function googleErrorMessage(body: Record<string, unknown>): string {
  const err = body.error;
  if (typeof err === "string") {
    const desc = body.error_description;
    return typeof desc === "string" ? `${err}: ${desc}` : err;
  }
  if (err && typeof err === "object" && "message" in err) {
    return String((err as { message: unknown }).message);
  }
  return "unknown error";
}

async function getAccessToken(config: {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
}): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) {
    return cachedToken.value;
  }

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: config.refreshToken,
      client_id: config.clientId,
      client_secret: config.clientSecret,
    }).toString(),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  const body = await readJsonSafe(res);

  if (!res.ok || typeof body.access_token !== "string") {
    throw new Error(
      `Gmail token exchange failed (HTTP ${res.status}): ${googleErrorMessage(body)}`,
    );
  }

  const expiresInSec =
    typeof body.expires_in === "number" ? body.expires_in : 0;
  cachedToken = {
    value: body.access_token,
    expiresAt: Date.now() + expiresInSec * 1000 - EXPIRY_SKEW_MS,
  };
  return cachedToken.value;
}

// WHY the REST API and not SMTP: the stored OAuth refresh token is scoped to
// gmail.send only, and smtp.gmail.com XOAUTH2 requires the full
// https://mail.google.com/ scope, so SMTP login is rejected with this token.
// nodemailer's streamTransport only builds the MIME message (no network), which
// we hand to users.messages.send. Switching to SMTP needs a re-consented token.
export async function sendViaGmail(
  opts: MailOptions,
  fromName: string,
): Promise<void> {
  const config = getGmailConfig();

  const built = await nodemailer
    .createTransport({ streamTransport: true, buffer: true })
    .sendMail({
      from: `"${fromName}" <${config.user}>`,
      to: opts.to,
      subject: opts.subject,
      text: opts.text,
      html: opts.html,
      replyTo: opts.replyTo ?? config.user,
      // WHY base64: same "=" corruption guard as the Zoho path (see zohoMailer.ts).
      textEncoding: "base64",
    });

  const accessToken = await getAccessToken(config);
  const res = await fetch(SEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      raw: Buffer.from(built.message as Buffer).toString("base64url"),
    }),
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (!res.ok) {
    const body = await readJsonSafe(res);
    throw new Error(
      `Gmail send failed (HTTP ${res.status}): ${googleErrorMessage(body)}`,
    );
  }
}
