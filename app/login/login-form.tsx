"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

type LoginFormProps = {
  callbackUrl: string;
  isGitHubSignInConfigured: boolean;
};

async function clearSiteClientStateBeforeLogin() {
  // Clear only browser-managed site storage before OAuth starts.
  // Do not clear cookies here because NextAuth needs them during auth.
  localStorage.clear();
  sessionStorage.clear();

  if ("caches" in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map((cacheName) => caches.delete(cacheName)));
  }
}

export function LoginForm({
  callbackUrl,
  isGitHubSignInConfigured,
}: LoginFormProps) {
  const [error, setError] = useState("");

  async function handleGitHubSignIn() {
    setError("");
    if (!isGitHubSignInConfigured) {
      setError("Add GitHub OAuth credentials to .env.local first.");
      return;
    }

    await clearSiteClientStateBeforeLogin().catch(() => {
      // Cleanup is helpful, but it should never block sign-in.
    });

    signIn("github", { callbackUrl });
  }

  return (
    <div className="stack">
      <div>
        <h1>Request Portal</h1>
        <p className="muted">
          Sign in with your GitHub account to access the dashboard.
        </p>
      </div>

      <button
        className="button button-primary"
        type="button"
        onClick={handleGitHubSignIn}
        disabled={!isGitHubSignInConfigured}
        title={
          isGitHubSignInConfigured
            ? "Continue with GitHub"
            : "Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to .env.local"
        }
      >
        Continue with GitHub
      </button>

      {!isGitHubSignInConfigured ? (
        <p className="error">
          GitHub sign-in is wired up but needs GitHub OAuth credentials in
          .env.local.
        </p>
      ) : null}

      {error ? <p className="error">{error}</p> : null}
    </div>
  );
}
