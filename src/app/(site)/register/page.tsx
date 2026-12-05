import Link from "next/link";
import { redirect } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { RegisterForm } from "@/components/forms";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Register" };

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  return (
    <div className="wrap">
      <PageIntro
        kicker="Register"
        title="Open a household ledger"
        lede="New accounts use the USER role. You can log sittings and read your own day sums. The sum is a count, not a health judgment."
      />
      <RegisterForm />
      <p>
        Already registered? <Link href="/login">Sign in</Link>.
      </p>
    </div>
  );
}
