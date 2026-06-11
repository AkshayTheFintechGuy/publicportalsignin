import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getUserProfile, upsertUserFromLogin } from "@/lib/users";
import { SignOutButton } from "../dashboard/sign-out-button";
import { updateProfileAction } from "./actions";

type ProfilePageProps = {
  searchParams?: Promise<{
    saved?: string;
  }>;
};

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const session = await getServerSession(authOptions);
  const params = await searchParams;

  if (!session?.user?.id) {
    redirect("/login");
  }

  const profile =
    (await getUserProfile(session.user.id)) ||
    (await upsertUserFromLogin({
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      provider: "github",
    }));

  return (
    <main className="page-shell">
      <section className="panel dashboard-panel">
        <div className="top-actions">
          <Link className="button button-secondary" href="/dashboard">
            Dashboard
          </Link>
          <SignOutButton />
        </div>

        <h1>Profile</h1>
        <p className="muted">
          Add or update your registration information for the request portal.
        </p>

        {params?.saved ? (
          <p className="success">Profile saved successfully.</p>
        ) : null}

        <div className="detail-list">
          <div className="detail-row">
            <strong>GitHub name</strong>
            <span>{profile.githubName}</span>
          </div>
          <div className="detail-row">
            <strong>GitHub email</strong>
            <span>{profile.githubEmail}</span>
          </div>
          <div className="detail-row">
            <strong>Last login</strong>
            <span>{new Date(profile.lastLoginAt).toLocaleString()}</span>
          </div>
        </div>

        <form className="profile-form" action={updateProfileAction}>
          <label className="field">
            <span className="label">Display name</span>
            <input
              className="input"
              name="displayName"
              defaultValue={profile.displayName}
            />
          </label>

          <label className="field">
            <span className="label">Registration email</span>
            <input
              className="input"
              name="email"
              type="email"
              defaultValue={profile.email}
            />
          </label>

          <label className="field">
            <span className="label">Phone</span>
            <input className="input" name="phone" defaultValue={profile.phone} />
          </label>

          <label className="field">
            <span className="label">Organization</span>
            <input
              className="input"
              name="organization"
              defaultValue={profile.organization}
            />
          </label>

          <label className="field">
            <span className="label">Job title</span>
            <input
              className="input"
              name="jobTitle"
              defaultValue={profile.jobTitle}
            />
          </label>

          <label className="field">
            <span className="label">Department</span>
            <input
              className="input"
              name="department"
              defaultValue={profile.department}
            />
          </label>

          <label className="field">
            <span className="label">Location</span>
            <input
              className="input"
              name="location"
              defaultValue={profile.location}
            />
          </label>

          <label className="field profile-form-full">
            <span className="label">Notes</span>
            <textarea
              className="input textarea"
              name="notes"
              defaultValue={profile.notes}
              rows={4}
            />
          </label>

          <button className="button button-primary profile-form-full" type="submit">
            Save profile
          </button>
        </form>
      </section>
    </main>
  );
}
