import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { isGitHubSignInConfigured } from "@/lib/auth";
import { authOptions } from "@/lib/auth";
import { LoginForm } from "./login-form";

type LoginPageProps = {
  searchParams?: Promise<{
    callbackUrl?: string | string[];
  }>;
};

function getSafeCallbackUrl(callbackUrl: string | string[] | undefined) {
  const value = Array.isArray(callbackUrl) ? callbackUrl[0] : callbackUrl;

  if (value?.startsWith("/") && !value.startsWith("//")) {
    return value;
  }

  return "/dashboard";
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getServerSession(authOptions);
  const params = await searchParams;
  const callbackUrl = getSafeCallbackUrl(params?.callbackUrl);

  if (session?.user) {
    redirect(callbackUrl);
  }

  return (
    <main className="page-shell">
      <section className="panel">
        <LoginForm
          callbackUrl={callbackUrl}
          isGitHubSignInConfigured={isGitHubSignInConfigured}
        />
      </section>
    </main>
  );
}
