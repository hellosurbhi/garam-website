import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const mockSendMail = vi.hoisted(() => vi.fn());
const mockCreateTransport = vi.hoisted(() =>
  vi.fn(() => ({ sendMail: mockSendMail })),
);

vi.mock("nodemailer", () => ({
  default: { createTransport: mockCreateTransport },
  createTransport: mockCreateTransport,
}));

const { sendViaGmail, resetGmailTokenCache } =
  await import("@/lib/gmailSender");

const baseOpts = {
  to: "recipient@example.com",
  subject: "Test subject",
  text: "Test body",
  html: "<p>Test body</p>",
};

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("gmailSender sendViaGmail", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    resetGmailTokenCache();
    vi.stubGlobal("fetch", fetchMock);
    import.meta.env.GMAIL_USER = "garammasaladating@gmail.com";
    import.meta.env.GMAIL_CLIENT_ID = "client-id";
    import.meta.env.GMAIL_CLIENT_SECRET = "client-secret";
    import.meta.env.GMAIL_REFRESH_TOKEN = "refresh-token";
    mockSendMail.mockResolvedValue({ message: Buffer.from("RAW MIME BODY") });
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve(
        url.includes("oauth2.googleapis.com")
          ? jsonResponse(200, { access_token: "access-1", expires_in: 3600 })
          : jsonResponse(200, { id: "gmail-msg-1" }),
      ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    delete import.meta.env.GMAIL_USER;
    delete import.meta.env.GMAIL_CLIENT_ID;
    delete import.meta.env.GMAIL_CLIENT_SECRET;
    delete import.meta.env.GMAIL_REFRESH_TOKEN;
  });

  it("throws, without any network call, when a credential is missing", async () => {
    delete import.meta.env.GMAIL_REFRESH_TOKEN;
    await expect(sendViaGmail(baseOpts, "Sender")).rejects.toThrow(
      "GMAIL_USER, GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET and GMAIL_REFRESH_TOKEN are required",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("exchanges the refresh token for an access token with a form body", async () => {
    await sendViaGmail(baseOpts, "Sender");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://oauth2.googleapis.com/token");
    expect(init.headers["Content-Type"]).toBe(
      "application/x-www-form-urlencoded",
    );
    const body = new URLSearchParams(init.body);
    expect(body.get("grant_type")).toBe("refresh_token");
    expect(body.get("refresh_token")).toBe("refresh-token");
    expect(body.get("client_id")).toBe("client-id");
    expect(body.get("client_secret")).toBe("client-secret");
  });

  it("builds the message from the Gmail address and the from name", async () => {
    await sendViaGmail({ ...baseOpts, replyTo: "reply@example.com" }, "Sender");
    expect(mockSendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: '"Sender" <garammasaladating@gmail.com>',
        to: baseOpts.to,
        subject: baseOpts.subject,
        text: baseOpts.text,
        html: baseOpts.html,
        replyTo: "reply@example.com",
        textEncoding: "base64",
      }),
    );
  });

  it("defaults replyTo to the Gmail address", async () => {
    await sendViaGmail(baseOpts, "Sender");
    expect(mockSendMail).toHaveBeenCalledWith(
      expect.objectContaining({ replyTo: "garammasaladating@gmail.com" }),
    );
  });

  it("posts the base64url message to the Gmail send endpoint with the bearer token", async () => {
    await sendViaGmail(baseOpts, "Sender");
    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toBe(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    );
    expect(init.headers.Authorization).toBe("Bearer access-1");
    expect(JSON.parse(init.body)).toEqual({
      raw: Buffer.from("RAW MIME BODY").toString("base64url"),
    });
  });

  it("reuses the access token for a second send instead of refreshing again", async () => {
    await sendViaGmail(baseOpts, "Sender");
    await sendViaGmail(baseOpts, "Sender");
    const tokenCalls = fetchMock.mock.calls.filter(([u]) =>
      String(u).includes("oauth2.googleapis.com"),
    );
    expect(tokenCalls).toHaveLength(1);
  });

  it("names the Google error when the token exchange fails, without echoing secrets", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(400, {
        error: "invalid_grant",
        error_description: "Token has been expired or revoked.",
      }),
    );
    const failure = sendViaGmail(baseOpts, "Sender");
    await expect(failure).rejects.toThrow(
      "Gmail token exchange failed (HTTP 400): invalid_grant: Token has been expired or revoked.",
    );
    await failure.catch((e: Error) => {
      expect(e.message).not.toContain("refresh-token");
      expect(e.message).not.toContain("client-secret");
    });
  });

  it("names the Gmail API error when the send fails", async () => {
    fetchMock.mockImplementation((url: string) =>
      Promise.resolve(
        url.includes("oauth2.googleapis.com")
          ? jsonResponse(200, { access_token: "access-1", expires_in: 3600 })
          : jsonResponse(403, { error: { message: "Daily limit exceeded" } }),
      ),
    );
    await expect(sendViaGmail(baseOpts, "Sender")).rejects.toThrow(
      "Gmail send failed (HTTP 403): Daily limit exceeded",
    );
  });
});
