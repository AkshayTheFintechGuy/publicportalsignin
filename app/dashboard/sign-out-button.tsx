"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      className="button button-danger"
      type="button"
      onClick={() => signOut({ callbackUrl: "/" })}
    >
      Logout / Reset Login
    </button>
  );
}
