import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import AdminLogin from "@/components/admin/AdminLogin";
import AdminDashboard from "@/components/admin/AdminDashboard";
import VerifyEmailNotice from "@/components/admin/VerifyEmailNotice";
export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    let unsub: ReturnType<typeof onAuthStateChanged> | undefined;
    getFirebaseAuth()
      .then((auth) => {
        unsub = onAuthStateChanged(auth, (next) => {
          setUser(next);
          setAuthed(!!next);
          setChecking(false);
        });
      })
      .catch(() => setChecking(false));
    return () => {
      unsub?.();
    };
  }, []);

  function handleLogout() {
    getFirebaseAuth().then((auth) => signOut(auth));
  }

  if (checking) return null;

  return authed ? (
    <>
      {user && <VerifyEmailNotice user={user} />}
      <AdminDashboard onLogout={handleLogout} />
    </>
  ) : (
    <AdminLogin onSuccess={() => setAuthed(true)} />
  );
}
