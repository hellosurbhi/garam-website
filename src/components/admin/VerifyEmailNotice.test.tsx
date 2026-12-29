import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import type { User } from "firebase/auth";
import { ADMIN_VERIFY_EMAIL_COPY as copy } from "@/data/admin";
import VerifyEmailNotice from "./VerifyEmailNotice";

const mockSend = vi.fn();
vi.mock("firebase/auth", () => ({
  sendEmailVerification: (user: User) => mockSend(user),
}));

function fakeUser(verified = false) {
  return {
    email: "admin@example.com",
    emailVerified: verified,
    reload: vi.fn().mockResolvedValue(undefined),
    getIdToken: vi.fn().mockResolvedValue("tok"),
  } as unknown as User;
}

describe("VerifyEmailNotice", () => {
  beforeEach(() => {
    mockSend.mockReset().mockResolvedValue(undefined);
  });
  afterEach(cleanup);

  it("renders nothing for a verified account", () => {
    const { container } = render(<VerifyEmailNotice user={fakeUser(true)} />);
    expect(container.innerHTML).toBe("");
  });

  it("sends the link, then says when it is still unconfirmed", async () => {
    const user = fakeUser();
    render(<VerifyEmailNotice user={user} />);
    fireEvent.click(screen.getByRole("button", { name: copy.send }));
    fireEvent.click(await screen.findByRole("button", { name: copy.confirm }));
    expect(mockSend).toHaveBeenCalledWith(user);
    expect((await screen.findByRole("alert")).textContent).toBe(copy.notYet);
    expect(user.getIdToken).not.toHaveBeenCalled();
  });

  it("refreshes the token and reloads once confirmed", async () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { reload });
    const user = fakeUser();
    vi.mocked(user.reload).mockImplementation(async () => {
      Object.assign(user, { emailVerified: true });
    });
    render(<VerifyEmailNotice user={user} />);
    fireEvent.click(screen.getByRole("button", { name: copy.send }));
    fireEvent.click(await screen.findByRole("button", { name: copy.confirm }));
    await vi.waitFor(() => expect(reload).toHaveBeenCalled());
    expect(user.getIdToken).toHaveBeenCalledWith(true);
    vi.unstubAllGlobals();
  });

  it("shows an error when sending fails", async () => {
    mockSend.mockRejectedValue(new Error("too many requests"));
    render(<VerifyEmailNotice user={fakeUser()} />);
    fireEvent.click(screen.getByRole("button", { name: copy.send }));
    expect((await screen.findByRole("alert")).textContent).toBe(copy.error);
  });
});
