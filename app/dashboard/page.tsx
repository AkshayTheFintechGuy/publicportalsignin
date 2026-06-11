import { getServerSession } from "next-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getLoginSessions } from "@/lib/login-log";
import { SignOutButton } from "./sign-out-button";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const loginSessions = await getLoginSessions();

  // Server-side protection keeps the page private even before client JS loads.
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="page-shell">
      <section className="panel dashboard-panel">
        <h1>Dashboard</h1>
        <p className="muted">You are signed in to the request portal MVP.</p>

        <div className="detail-list">
          <div className="detail-row">
            <strong>Email</strong>
            <span>{session.user.email || "Not available from GitHub"}</span>
          </div>

          <div className="detail-row">
            <strong>Name</strong>
            <span>{session.user.name || "Not provided"}</span>
          </div>
        </div>

        <div className="top-actions">
          <Link className="button button-secondary" href="/profile">
            Profile
          </Link>
          <SignOutButton />
        </div>

        <section className="notepad-log">
          <h2>Login session log</h2>
          <div className="notepad-table" role="region" aria-label="Login session log">
            <table>
              <thead>
                <tr>
                  <th>LOGIN AT</th>
                  <th>NAME</th>
                  <th>EMAIL</th>
                  <th>PROVIDER</th>
                </tr>
              </thead>
              <tbody>
                {loginSessions.length > 0 ? (
                  loginSessions.map((loginSession) => (
                    <tr key={loginSession.id}>
                      <td>{new Date(loginSession.loginAt).toLocaleString()}</td>
                      <td>{loginSession.name}</td>
                      <td>{loginSession.email}</td>
                      <td>{loginSession.provider}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4}>No login sessions recorded yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}
