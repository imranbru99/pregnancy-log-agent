import { SiteFooter, SiteHeader } from "@/components/shells";
import { publicBrand } from "@/lib/settings";
import { getSessionUser } from "@/server/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  let supportEmail = "hello@weekline.test";
  try {
    supportEmail = (await publicBrand()).supportEmail;
  } catch {
    supportEmail = "hello@weekline.test";
  }
  return (
    <>
      <SiteHeader user={user} />
      <main id="main">{children}</main>
      <SiteFooter supportEmail={supportEmail} />
    </>
  );
}
