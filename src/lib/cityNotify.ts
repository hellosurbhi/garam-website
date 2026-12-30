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
import type { CityBox } from "@/utils/cityBox";
import { validateEmail } from "@/utils/validateEmail";

/**
 * WHY: keyed by city, not the site-wide "gmd-popup-subscribed" flag. That flag
 * is also set by signups that never named this city, and telling those people
 * "we'll email you the ticket link" would be untrue.
 */
const signedUpKey = (citySlug: string) => `gmd-city-signup-${citySlug}`;

/** Email, then an optional phone number, in the city page signup box. */
export function wireCityNotify(root: HTMLElement): void {
  let source = root.dataset.source ?? "city-page";
  const city = root.dataset.city ?? "";
  const sourceCitySlug = root.dataset.citySlug ?? "";
  let email = "";
  let saved: LeadCaptureResult | null = null;

  /** A presale box switches to the on sale words and source together. */
  const showOpened = (opened: NonNullable<CityBox["opened"]>) => {
    const write = (selector: string, text: string) => {
      const element = root.querySelector(selector);
      if (element) element.textContent = text;
    };
    write(".city-notify__title", opened.heading);
    write(".city-notify__desc", opened.body);
    write('[data-form="email"] button', opened.button);
    write(".city-notify__done", opened.done);
    source = opened.source;
    // The view event reads this attribute when the box scrolls into view.
    root.dataset.phView = `email_${opened.source}`;
  };
  if (root.dataset.opened) {
    const opened = JSON.parse(root.dataset.opened) as NonNullable<
      CityBox["opened"]
    >;
    // WHY rechecked on wake: a clock set back leaves time still to wait.
    const openWhenDue = () => {
      const wait = Date.parse(opened.at) - Date.now();
      if (wait <= 0) showOpened(opened);
      else if (wait < 2 ** 31) setTimeout(openWhenDue, wait);
    };
    openWhenDue();
  }

  const steps = root.querySelector<HTMLElement>(".city-notify__steps");
  const showStep = (name: "email" | "phone" | "done") => {
    root.querySelectorAll<HTMLElement>("[data-step]").forEach((step) => {
      step.hidden = step.dataset.step !== name;
    });
  };
  /** A step change the visitor asked for. */
  const advance = (name: "phone" | "done") => {
    // Holds the box at its height so nothing under it moves.
    if (steps) steps.style.minHeight = `${steps.offsetHeight}px`;
    showStep(name);
    // WHY: the focused button just disappeared. preventScroll keeps the
    // reader where they are.
    root
      .querySelector<HTMLElement>(`[data-step="${name}"]`)
      ?.focus({ preventScroll: true });
  };

  if (safeLocalStorage.getItem(signedUpKey(sourceCitySlug))) showStep("done");

  /** Bind one form; its button works only once the input is valid. */
  const bind = (
    stage: "email" | "phone",
    failure: string,
    invalid: string,
    isValid: (input: HTMLInputElement) => boolean,
    save: (value: string) => Promise<void>,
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

    // Typing during a save must not allow a second one.
    let saving = false;
    const sync = () => {
      button.disabled = saving || !isValid(input);
      if (isValid(input)) error.hidden = true;
    };
    input.addEventListener("input", sync);
    // Autofill and form restore can fill the field without an input event.
    input.addEventListener("change", sync);
    window.addEventListener("pageshow", sync);
    input.addEventListener("blur", () => {
      if (input.value.trim() && !isValid(input)) fail(invalid);
    });
    sync();

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (saving || !isValid(input)) return;
      saving = true;
      button.disabled = true;
      error.hidden = true;
      try {
        await save(input.value);
        advance(stage === "email" ? "phone" : "done");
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
        saving = false;
        button.disabled = !isValid(input);
      }
    });
  };

  // WHY: needs both checks. The browser passes "name@gmail", which the server
  // rejects; the server's rule passes "a@b..com", which the browser refuses to
  // submit. Dropping either leaves a button that turns on and then fails.
  const emailValid = (input: HTMLInputElement) =>
    input.validity.valid && !validateEmail(input.value);
  bind(
    "email",
    CITY_NOTIFY.emailError,
    CITY_NOTIFY.emailInvalid,
    emailValid,
    async (value) => {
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
    },
  );

  const phoneValid = (input: HTMLInputElement) =>
    Boolean(cleanPhone(input.value));
  bind(
    "phone",
    CITY_NOTIFY.phoneError,
    CITY_NOTIFY.phoneInvalid,
    phoneValid,
    async (value) => {
      const phone = cleanPhone(value)!;
      const attribution = await buildLeadAttribution({
        source,
        sourceCitySlug,
      });
      if (saved) await updateLeadPhone(saved, phone);
      else await captureLead({ email, phone, city, ...attribution });
      trackLeadEvent("lead_phone_submitted", attribution);
    },
  );

  root.querySelector(".city-notify__skip")?.addEventListener("click", () => {
    advance("done");
  });
}
