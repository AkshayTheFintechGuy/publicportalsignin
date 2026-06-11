import type { NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";
import { recordLoginSession } from "./login-log";
import { syncUserToSharePoint } from "./sharepoint";
import { upsertUserFromLogin } from "./users";

function cleanEnvValue(value: string | undefined) {
  return value?.trim().replace(/^"|"$/g, "");
}

function getProviderProfileId(profile: unknown) {
  if (profile && typeof profile === "object" && "id" in profile) {
    return String(profile.id);
  }

  return undefined;
}

const githubClientId = cleanEnvValue(process.env.GITHUB_CLIENT_ID);
const githubClientSecret = cleanEnvValue(process.env.GITHUB_CLIENT_SECRET);

const providers: NextAuthOptions["providers"] = [];

if (githubClientId && githubClientSecret) {
  providers.push(
    GitHubProvider({
      clientId: githubClientId,
      clientSecret: githubClientSecret,
      authorization: {
        params: {
          scope: "read:user user:email",
        },
      },
    }),
  );
}

export const isGitHubSignInConfigured = Boolean(
  githubClientId && githubClientSecret,
);

export const authOptions: NextAuthOptions = {
  // JWT sessions keep the MVP stateless and avoid needing a database.
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers,
  events: {
    async signIn({ account, profile, user }) {
      const userId =
        user.id || getProviderProfileId(profile) || user.email || "unknown";

      // GitHub users can be synced later, but this is still a no-op in the MVP.
      if (user.email) {
        await syncUserToSharePoint({
          id: userId,
          email: user.email,
          name: user.name,
        });
      }

      await upsertUserFromLogin({
        id: userId,
        email: user.email,
        name: user.name,
        provider: account?.provider,
        providerAccountId: account?.providerAccountId,
      });

      await recordLoginSession({
        loginAt: new Date().toISOString(),
        provider: account?.provider || "github",
        userId,
        name: user.name || "Not provided",
        email: user.email || "Not available from GitHub",
      });
    },
  },
  callbacks: {
    async jwt({ token, user }) {
      // On login, copy the GitHub user fields into the JWT.
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
      }

      return token;
    },
    async session({ session, token }) {
      // Expose the JWT fields on session.user for server and client components.
      if (session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email;
        session.user.name = token.name;
      }

      return session;
    },
  },
};
