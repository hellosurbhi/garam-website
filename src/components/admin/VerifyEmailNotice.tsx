import { useState } from "react";
import { sendEmailVerification, type User } from "firebase/auth";
import { ADMIN_VERIFY_EMAIL_COPY as copy } from "@/data/admin";
import styles from "./VerifyEmailNotice.module.css";

// WHY: the admin API and the Firebase rules only trust an allowlisted email
// once it is verified, and password accounts start unverified. Without this
// the owner would need the service account key to get back into the admin.
export default function VerifyEmailNotice({ user }: { user: User }) {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  if (user.emailVerified) return null;

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setProblem("");
    try {
      await action();
    } catch {
      setProblem(copy.error);
    } finally {
      setBusy(false);
    }
  }

  const send = () =>
    run(async () => {
      await sendEmailVerification(user);
      setSent(true);
    });

  const confirm = () =>
    run(async () => {
      await user.reload();
      if (!user.emailVerified) {
        setProblem(copy.notYet);
        return;
      }
      // The cached ID token still says unverified until it is refreshed.
      await user.getIdToken(true);
      window.location.reload();
    });

  return (
    <section className={styles.notice}>
      <p className={styles.text}>
        {sent ? copy.sent : `${copy.message} ${user.email}.`}
      </p>
      <button
        type="button"
        className={styles.button}
        disabled={busy}
        onClick={sent ? confirm : send}
      >
        {sent ? copy.confirm : copy.send}
      </button>
      {problem && (
        <p className={styles.problem} role="alert">
          {problem}
        </p>
      )}
    </section>
  );
}
