// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

const submitEmailSignup = vi.fn(() => new Promise<never>(() => {}));
vi.mock("@/lib/emailSignup", () => ({ submitEmailSignup }));
const { wireCityNotify } = await import("./cityNotify");

function mount(opened?: object): HTMLElement {
  document.body.innerHTML = `<section data-source="city_presale">
    <h2 class="city-notify__title">Want the Boston ticket link?</h2>
    <div data-step="email"><p class="city-notify__desc">Soon</p>
      <form data-form="email"><input type="email" />
        <p class="city-notify__error" hidden></p>
        <button type="submit" disabled>Email Me the Link</button>
      </form>
    </div>
    <p data-step="done" class="city-notify__done" hidden>Sent</p>
  </section>`;
  const root = document.querySelector("section")!;
  if (opened) root.dataset.opened = JSON.stringify(opened);
  wireCityNotify(root);
  return root;
}

function type(value: string): void {
  const input = document.querySelector("input")!;
  input.value = value;
  input.dispatchEvent(new Event("input"));
}

const submit = () =>
  document.querySelector("form")!.dispatchEvent(new Event("submit"));

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  submitEmailSignup.mockClear();
});

describe("city signup box", () => {
  it("keeps the button off until the email is valid", () => {
    mount();
    const button = document.querySelector("button")!;
    type("nope");
    expect(button.disabled).toBe(true);
    type("priya@gmail");
    expect(button.disabled).toBe(true);
    type("priya@example..com");
    expect(button.disabled).toBe(true);
    type("a@example.com");
    expect(button.disabled).toBe(false);
  });

  it("turns the button on when autofill only fires change", () => {
    mount();
    const input = document.querySelector("input")!;
    input.value = "a@example.com";
    input.dispatchEvent(new Event("change"));
    expect(document.querySelector("button")!.disabled).toBe(false);
  });

  it("sends one signup even if the visitor keeps typing", () => {
    mount();
    type("a@example.com");
    submit();
    type("ab@example.com");
    submit();
    expect(document.querySelector("button")!.disabled).toBe(true);
    expect(submitEmailSignup).toHaveBeenCalledTimes(1);
  });

  it("switches words and source once presale opens", () => {
    mount({
      at: "2000-01-01T00:00:00Z",
      heading: "Can't make January 16?",
      body: "Next one",
      button: "Keep Me Posted",
      done: "You're on the list.",
      source: "city-page",
    });
    expect(document.querySelector("button")!.textContent).toBe(
      "Keep Me Posted",
    );
    type("a@example.com");
    submit();
    expect(submitEmailSignup).toHaveBeenCalledWith(
      expect.objectContaining({ source: "city-page" }),
    );
  });

  it("waits on if the clock moved back, then records the new source", () => {
    vi.useFakeTimers({ now: Date.parse("2027-01-01T00:00:00Z") });
    const root = mount({
      at: "2027-01-01T00:00:01Z",
      heading: "Open",
      body: "Body",
      button: "Send",
      done: "Done",
      source: "city-page",
    });
    vi.setSystemTime(Date.parse("2026-12-31T23:59:50Z"));
    vi.advanceTimersByTime(1000);
    expect(root.dataset.phView).toBeUndefined();
    vi.advanceTimersByTime(10_000);
    expect(root.dataset.phView).toBe("email_city-page");
    vi.useRealTimers();
  });
});
