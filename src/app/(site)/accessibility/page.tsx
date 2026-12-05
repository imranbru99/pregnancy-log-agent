import { PageIntro } from "@/components/bits";
import { COUNT_LINE } from "@/lib/constants";

export const metadata = { title: "Accessibility" };

export default function AccessPage() {
  return (
    <div className="wrap prose">
      <PageIntro
        kicker="Access"
        title="Paper that can be read"
        lede="Charcoal type on blush paper, a skip link, labeled fields, and a dark paper toggle."
      />
      <p>
        The coral mark is a single rule under the header. It is not the only way a control is identified. Buttons use
        charcoal and paper, and focus is a visible outline.
      </p>
      <p>
        Forms have visible labels. Tables keep their headers. The week list and calendar repeat numbers as text. {COUNT_LINE}{" "}
        That sentence is text, not a color.
      </p>
      <p>
        If a control is hard to use, write through the contact form or to me@imrandev.bd. The message stays on this install
        until the office reads it.
      </p>
    </div>
  );
}
