import type { Metadata } from "next";
import { EnquiryForm } from "@/components/enquiry-form";

export const metadata: Metadata = { title: "Installation enquiry", robots: { index: false, follow: false } };

export default function EnquiryPage() {
  return (
    <main id="main" className="wrap section">
      <h1>Installation enquiry</h1>
      <p className="lede">
        Use this to draft a note for a home, a shop, or an apartment association. It is stored in this browser only. It is not sent to anyone, and it does not mean installation is offered where you are.
      </p>
      <EnquiryForm />
    </main>
  );
}
