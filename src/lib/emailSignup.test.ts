import { beforeEach, describe, expect, it, vi } from "vitest";

const captureLead = vi.fn();
const identifyLead = vi.fn();
const trackLeadEvent = vi.fn();

vi.mock("@/lib/leadSubmission", () => ({ captureLead }));
vi.mock("@/lib/analytics", () => ({ identifyLead, trackLeadEvent }));
vi.mock("@/lib/leadAttribution", () => ({
  buildLeadAttribution: async ({ source }: { source: string }) => ({ source }),
}));

const { submitEmailSignup } = await import("@/lib/emailSignup");

describe("submitEmailSignup", () => {
  beforeEach(() => vi.clearAllMocks());

  it("saves the city with the email and counts one signup", async () => {
    captureLead.mockResolvedValue({ id: "a" });
    await submitEmailSignup({
      email: "a@example.com",
      source: "city_no_date",
      city: "Boston",
    });
    expect(captureLead).toHaveBeenCalledWith(
      expect.objectContaining({ email: "a@example.com", city: "Boston" }),
    );
    expect(
      trackLeadEvent.mock.calls.filter(([name]) => name === "email_signup"),
    ).toHaveLength(1);
  });

  it("throws and counts nothing when the save fails", async () => {
    captureLead.mockRejectedValue(new Error("save failed"));
    await expect(
      submitEmailSignup({ email: "a@example.com", source: "links" }),
    ).rejects.toThrow("save failed");
    expect(identifyLead).not.toHaveBeenCalled();
    expect(trackLeadEvent).not.toHaveBeenCalled();
  });
});
