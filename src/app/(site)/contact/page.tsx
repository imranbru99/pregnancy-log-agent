import { PageIntro, Flash } from "@/components/bits";
import { ContactForm } from "@/components/forms";
import { getSessionUser } from "@/server/session";

export const metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const user = await getSessionUser();
  const query = await searchParams;
  return (
    <div className="wrap">
      <PageIntro
        kicker="Contact"
        title="Leave a message on this install"
        lede="The form stores a row in the database. Weekline does not send email. For the software author, write to me@imrandev.bd."
      />
      <Flash sent={query.sent} />
      <ContactForm name={user?.name || ""} email={user?.email || ""} />
    </div>
  );
}
