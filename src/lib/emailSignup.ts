import { identifyLead, trackLeadEvent } from "@/lib/analytics";
import { buildLeadAttribution } from "@/lib/leadAttribution";
import type { LeadAttribution } from "@/lib/leadAttribution";
import { captureLead } from "@/lib/leadSubmission";
import type { LeadCaptureResult } from "@/lib/leadSubmission";

interface EmailSignup {
  email: string;
  source: string;
  city?: string;
  cityInputSource?: "entered";
  sourceCitySlug?: string;
}

/** Save one email signup and count it. Throws when the save fails. */
export async function submitEmailSignup({
  email,
  source,
  city,
  cityInputSource,
  sourceCitySlug,
}: EmailSignup): Promise<{
  captured: LeadCaptureResult;
  attribution: LeadAttribution;
}> {
  const attribution = await buildLeadAttribution({ source, sourceCitySlug });
  const captured = await captureLead({
    email,
    ...(city ? { city, cityInputSource } : {}),
    ...attribution,
  });
  identifyLead(email, attribution);
  trackLeadEvent("lead_email_submitted", attribution);
  trackLeadEvent("email_signup", attribution);
  return { captured, attribution };
}
