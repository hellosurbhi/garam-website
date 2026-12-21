import nodemailer from "nodemailer";
import { sendViaGmail } from "@/lib/gmailSender";

export interface MailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

function getSmtpConfig() {
  const user = import.meta.env.ZOHO_SMTP_USER;
  const pass = import.meta.env.ZOHO_SMTP_PASS;
  const fromName =
    import.meta.env.ZOHO_FROM_NAME ?? "Surbhi from Garam Masala Dating";

  if (!user || !pass) {
    throw new Error("ZOHO_SMTP_USER and ZOHO_SMTP_PASS are required");
  }

  return { user, pass, fromName };
}

// WHY this file keeps its Zoho name and all Zoho code: Zoho can be switched
// back on by setting MAIL_PROVIDER=zoho (or unsetting it) once the block on the
// mailbox is lifted. Zoho is the default so nothing changes until Gmail is
// explicitly selected.
export async function sendMail(opts: MailOptions): Promise<void> {
  const provider = import.meta.env.MAIL_PROVIDER ?? "zoho";
  if (provider !== "zoho" && provider !== "gmail") {
    throw new Error('MAIL_PROVIDER must be "zoho" or "gmail"');
  }

  if (provider === "gmail") {
    const fromName =
      import.meta.env.ZOHO_FROM_NAME ?? "Surbhi from Garam Masala Dating";
    await sendViaGmail(opts, fromName);
    return;
  }

  const { user, pass, fromName } = getSmtpConfig();

  const transport = nodemailer.createTransport({
    host: "smtp.zoho.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });

  await transport.sendMail({
    from: `"${fromName}" <${user}>`,
    to: opts.to,
    subject: opts.subject,
    text: opts.text,
    html: opts.html,
    replyTo: opts.replyTo ?? user,
    // WHY base64, not the default quoted-printable: QP encodes bytes as
    // =XX sequences, and somewhere in the Zoho delivery path literal "="
    // in body text (every URL query string, e.g. "?city=Edmonton") was
    // being mis-decoded and rendered as "city�monton" in the failure
    // alerts. base64 has no in-band "=" escaping, so URLs survive intact.
    // Removing this reintroduces corrupted alert emails.
    textEncoding: "base64",
  });
}
