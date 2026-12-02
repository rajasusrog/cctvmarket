import type { Metadata } from "next";
import { ReceiptView } from "@/components/receipt-view";

export const metadata: Metadata = { title: "Test order", robots: { index: false, follow: false } };

export default function ResultPage() {
  return (
    <main id="main" className="wrap section">
      <h1>Test order</h1>
      <ReceiptView />
    </main>
  );
}
