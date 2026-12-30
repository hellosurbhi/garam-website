import type { APIRoute } from "astro";
import { createHash, createHmac, timingSafeEqual } from "crypto";
import { Resend } from "resend";
import { getFirestoreAccessToken } from "@/lib/firestoreAdmin";
import { alertOps } from "@/lib/opsAlert";

export const prerender = false;

/** Upserts the opt-out the email sender reads (sync_suppressions.py). */
async function recordUnsubscribe(email: string, source: string): Promise<void> {
  const normalized = email.toLowerCase();
  const docId = createHash("sha256").update(normalized).digest("hex");
  const projectId = import.meta.env.PUBLIC_FIREBASE_PROJECT_ID;
  const token = await getFirestoreAccessToken();
  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/email_unsubscribes/${docId}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fields: {
          email: { stringValue: normalized },
          source: { stringValue: source },
          createdAt: { timestampValue: new Date().toISOString() },
        },
      }),
    },
  );
  if (!res.ok) throw new Error(`Firestore ${res.status}`);
}

/**
 * RFC 8058 one-click unsubscribe. Mail clients (Apple Mail, Gmail) POST here
 * with the body `List-Unsubscribe=One-Click` when the person taps Unsubscribe
 * on a message carrying `List-Unsubscribe-Post`. The link is the same signed
 * `?email=&sig=` pair as GET, signed over the exact email string in the URL.
 *
 * WHY Firestore, not just the Resend audience: the email sender reads its
 * suppression list from `email_unsubscribes` (sync_suppressions.py), because
 * the Resend audience only covers contestants. WHY admin token: the public
 * create pattern in capture-lead.ts cannot write a locked collection.
 * WHY no rate limit and 200 with no redirect: clients retry on non-2xx and
 * never follow redirects, and a limit could drop a genuine opt-out.
 */
export const POST: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const email = url.searchParams.get("email") ?? "";
  const sig = url.searchParams.get("sig") ?? "";
  const secret = import.meta.env.UNSUBSCRIBE_SECRET;
  if (!secret)
    return new Response("Server configuration error", { status: 500 });
  if (!email || !/^[0-9a-fA-F]{64}$/.test(sig)) {
    return new Response("Invalid link", { status: 400 });
  }
  const expected = Buffer.from(
    createHmac("sha256", secret).update(email).digest("hex"),
    "hex",
  );
  const given = Buffer.from(sig, "hex");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return new Response("Invalid link", { status: 403 });
  }

  try {
    await recordUnsubscribe(email, "one-click");
  } catch (err) {
    await alertOps({
      flow: "ops",
      stage: "unsubscribe_write",
      errorMessage: err instanceof Error ? err.message : String(err),
      context: { email: email.toLowerCase() },
    }).catch(() => {});
    // 500 makes the mail client retry instead of believing the opt-out landed.
    return new Response("Could not record unsubscribe", { status: 500 });
  }
  return new Response("Unsubscribed", { status: 200 });
};

export const GET: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const email = url.searchParams.get("email");
  const sig = url.searchParams.get("sig");

  if (!email || !sig) {
    return new Response(
      page(
        "Invalid link",
        "This unsubscribe link is missing required parameters.",
      ),
      {
        status: 400,
        headers: { "Content-Type": "text/html" },
      },
    );
  }

  const secret = import.meta.env.UNSUBSCRIBE_SECRET;
  if (!secret) {
    return new Response(page("Error", "Server configuration error."), {
      status: 500,
      headers: { "Content-Type": "text/html" },
    });
  }

  // Validate sig is proper SHA-256 hex (64 lowercase hex chars) before buffer ops
  if (!/^[0-9a-fA-F]{64}$/.test(sig)) {
    return new Response(
      page("Invalid link", "This unsubscribe link has expired or is invalid."),
      {
        status: 403,
        headers: { "Content-Type": "text/html" },
      },
    );
  }

  const expectedSig = createHmac("sha256", secret).update(email).digest("hex");
  const sigBuffer = Buffer.from(sig, "hex");
  const expectedBuffer = Buffer.from(expectedSig, "hex");

  if (
    sigBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    return new Response(
      page("Invalid link", "This unsubscribe link has expired or is invalid."),
      {
        status: 403,
        headers: { "Content-Type": "text/html" },
      },
    );
  }

  const apiKey = import.meta.env.RESEND_API_KEY;
  const audienceId = import.meta.env.RESEND_CONTESTANT_AUDIENCE_ID;
  if (apiKey && audienceId) {
    try {
      const resend = new Resend(apiKey);
      await resend.contacts.update({
        audienceId,
        id: email,
        unsubscribed: true,
      });
    } catch {
      // Contact may not exist in audience; that's fine
    }
  }

  // WHY: a browser click on the https link must reach the same list the sender
  // reads, not only the Resend contestant audience (Fable audit 2026-12-25).
  try {
    await recordUnsubscribe(email, "link");
  } catch (err) {
    await alertOps({
      flow: "ops",
      stage: "unsubscribe_write",
      errorMessage: err instanceof Error ? err.message : String(err),
      context: { email: email.toLowerCase() },
    }).catch(() => {});
    return new Response(
      page("Error", "We could not record this right now. Please try again."),
      { status: 500, headers: { "Content-Type": "text/html" } },
    );
  }

  return new Response(
    page(
      "Unsubscribed",
      "You've been removed from our mailing list. You won't receive any more emails from us.",
    ),
    { status: 200, headers: { "Content-Type": "text/html" } },
  );
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function page(title: string, message: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)} | Garam Masala Dating</title>
  <style>
    body { font-family: 'Nunito', Arial, sans-serif; background: #FFF8F0; margin: 0; padding: 80px 16px; text-align: center; color: #1A1A1A; }
    h1 { font-family: 'Playfair Display', Georgia, serif; font-size: 28px; margin-bottom: 12px; }
    p { font-size: 16px; color: #666; line-height: 1.6; max-width: 400px; margin: 0 auto; }
    a { color: #DC2626; }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <p>${escapeHtml(message)}</p>
  <p style="margin-top: 24px"><a href="https://garammasaladating.com">Back to Garam Masala Dating</a></p>
</body>
</html>`;
}
