import type { Metadata } from "next";
import { readParam } from "@/lib/params";
import { FinderForm } from "@/components/finder-form";

export const metadata: Metadata = {
  title: "Setup finder",
  description: "Answer five questions and get an editable CCTV list from the demo catalogue.",
};

export default async function FinderPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const read = await readParam(searchParams);
  return (
    <main id="main" className="wrap section">
      <h1>Setup finder</h1>
      <p className="lede">
        Tell us the property, what you want to see, how many cameras, what cabling is already there, and the budget band you have in mind. The suggestion explains each choice and stays editable. It is not a site design.
      </p>
      <noscript>
        <p>This form needs JavaScript. You can still read the catalogue without it.</p>
      </noscript>
      <FinderForm initialProperty={read("property")} />
    </main>
  );
}
