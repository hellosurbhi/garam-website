import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createHmac } from "crypto";

vi.mock("@/lib/firestoreAdmin", () => ({
  getFirestoreAccessToken: vi.fn(async () => "tok"),
}));
vi.mock("@/lib/opsAlert", () => ({ alertOps: vi.fn(async () => undefined) }));

const { POST, GET } = await import("@/pages/api/unsubscribe");
const { alertOps } = await import("@/lib/opsAlert");

const SECRET = "test-secret";
const sign = (e: string) =>
  createHmac("sha256", SECRET).update(e).digest("hex");
const call = (email: string, sig: string) =>
  POST({
    request: new Request(
      `https://garammasaladating.com/api/unsubscribe?email=${encodeURIComponent(email)}&sig=${sig}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click",
      },
    ),
  } as Parameters<typeof POST>[0]);

describe("one-click unsubscribe POST", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    import.meta.env.UNSUBSCRIBE_SECRET = SECRET;
    import.meta.env.PUBLIC_FIREBASE_PROJECT_ID = "test-project";
  });
  afterEach(() => {
    delete import.meta.env.UNSUBSCRIBE_SECRET;
    delete import.meta.env.PUBLIC_FIREBASE_PROJECT_ID;
  });

  it("records a lowercased email in email_unsubscribes and returns 200", async () => {
    const f = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("{}", { status: 200 }));
    const e = "Someone+tag@iCloud.com";
    const res = await call(e, sign(e));
    expect(res.status).toBe(200);
    const [url, init] = f.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/documents/email_unsubscribes/");
    expect(JSON.parse(String(init.body)).fields.email.stringValue).toBe(
      "someone+tag@icloud.com",
    );
  });

  it("rejects a bad signature without touching Firestore", async () => {
    const f = vi.spyOn(globalThis, "fetch");
    const res = await call("a@icloud.com", sign("b@icloud.com"));
    expect(res.status).toBe(403);
    expect(f).not.toHaveBeenCalled();
  });

  it("rejects a malformed signature", async () => {
    const res = await call("a@icloud.com", "zz");
    expect(res.status).toBe(400);
  });

  it("returns 500 and alerts when Firestore fails, so the mail client retries", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("{}", { status: 503 }),
    );
    const res = await call("a@icloud.com", sign("a@icloud.com"));
    expect(res.status).toBe(500);
    expect(alertOps).toHaveBeenCalled();
  });

  it("GET (browser click) also records the opt-out", async () => {
    const f = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("{}", { status: 200 }));
    const e = "a@icloud.com";
    const res = await GET({
      request: new Request(
        `https://garammasaladating.com/api/unsubscribe?email=${encodeURIComponent(e)}&sig=${sign(e)}`,
      ),
    } as Parameters<typeof GET>[0]);
    expect(res.status).toBe(200);
    expect(String(f.mock.calls[0][0])).toContain("/email_unsubscribes/");
  });
});
