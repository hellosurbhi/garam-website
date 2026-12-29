import { CITY_NOTIFY } from "@/data/copy";
import { trackError, trackLeadEvent } from "@/lib/analytics";
import { submitEmailSignup } from "@/lib/emailSignup";
import { reportFailure } from "@/lib/failureAlert";
import { buildLeadAttribution } from "@/lib/leadAttribution";
import {
  captureLead,
  updateLeadPhone,
  type LeadCaptureResult,
} from "@/lib/leadSubmission";
import { cleanPhone } from "@/lib/phone";
import { safeLocalStorage } from "@/lib/safeStorage";

/**
 * WHY: keyed by city, not the site-wide "gmd-popup-subscribed" flag. That flag
 * is also set by signups that never named this city, and telling those people
 * "we'll email you the ticket link" would be untrue.
 */
const signedUpKey = (citySlug: string) => `gmd-city-signup-${citySlug}`;

/** Email, then an optional phone number, in the city page signup box. */
export function wireCityNotify(root: HTMLElement): void {
  const source = root.dataset.source ?? "city-page";
  const city = root.dataset.city ?? "";
  const sourceCitySlug = root.dataset.citySlug ?? "";
  let email = "";
  let saved: LeadCaptureResult | null = null;

  const showStep = (name: "email" | "phone" | "done") => {
    root.querySelectorAll<HTMLElement>("[data-step]").forEach((step) => {
      step.hidden = step.dataset.step !== name;
    });
  };

  if (safeLocalStorage.getItem(signedUpKey(sourceCitySlug))) showStep("done");

  /** Bind one form; `save` returns false when the input needs fixing. */
  const bind = (
    stage: "email" | "phone",
    failure: string,
    save: (value: string, fail: (m: string) => void) => Promise<boolean>,
  ) => {
    const form = root.querySelector(`[data-form="${stage}"]`);
    const input = form?.querySelector("input");
    const button = form?.querySelector("button");
    const error = form?.querySelector<HTMLElement>(".city-notify__error");
    if (!form || !input || !button || !error) return;
    const fail = (message: string) => {
      error.textContent = message;
      error.hidden = false;
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      button.disabled = true;
      error.hidden = true;
      try {
        if (await save(input.value, fail)) {
          showStep(stage === "email" ? "phone" : "done");
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        fail(failure);
        // A failed capture is a silently lost lead; page with the email so
        // the person is recoverable.
        reportFailure({
          flow: "lead",
          stage,
          errorMessage: message,
          contact: { email },
        });
        trackError({
          error_message: message,
          error_type: "api_error",
          component: "CityNotify",
          email,
        });
      } finally {
        button.disabled = false;
      }
    });
  };

  bind("email", CITY_NOTIFY.emailError, async (value) => {
    email = value;
    const { captured } = await submitEmailSignup({
      email,
      source,
      city,
      sourceCitySlug,
    });
    saved = captured.id ? captured : null;
    safeLocalStorage.setItem(signedUpKey(sourceCitySlug), "1");
    // Stops the site-wide popup asking someone who just signed up.
    safeLocalStorage.setItem("gmd-popup-subscribed", "1");
    return true;
  });

  bind("phone", CITY_NOTIFY.phoneError, async (value, fail) => {
    if (!value.trim()) return true;
    const phone = cleanPhone(value);
    if (!phone) {
      fail(CITY_NOTIFY.phoneInvalid);
      return false;
    }
    const attribution = await buildLeadAttribution({ source, sourceCitySlug });
    if (saved) await updateLeadPhone(saved, phone);
    else await captureLead({ email, phone, city, ...attribution });
    trackLeadEvent("lead_phone_submitted", attribution);
    return true;
  });

  root.querySelector(".city-notify__skip")?.addEventListener("click", () => {
    showStep("done");
  });
}
