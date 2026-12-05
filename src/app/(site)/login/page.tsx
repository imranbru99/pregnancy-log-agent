import Link from "next/link";
import { redirect } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { LoginForm } from "@/components/forms";
import { safeNext } from "@/lib/validators";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  const next = safeNext((await searchParams).next ?? null);
  return (
    <div className="wrap">
      <PageIntro kicker="Sign in" title="Open your ledger" lede="Use the email and password for this install. The sum is a count, not a health judgment." />
      <LoginForm next={next} />
      <p>
        Need an account? <Link href="/register">Register a household ledger</Link>.
      </p>
      <Flash />
    </div>
  );
}
