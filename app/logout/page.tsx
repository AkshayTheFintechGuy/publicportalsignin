"use client";

import { signOut } from "next-auth/react";
import { useEffect } from "react";

export default function LogoutPage() {
  useEffect(() => {
    // Clear NextAuth cookies/session state, then send the user home.
    signOut({ callbackUrl: "/" });
  }, []);

  return (
    <main className="page-shell">
      <section className="panel">
        <h1>Logout / Reset Login</h1>
        <p className="muted">Signing you out and resetting login...</p>
      </section>
    </main>
  );
}
