import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default function CheckoutPage() {
  return (
    <main id="main" className="wrap section">
      <h1>Checkout</h1>
      <p className="lede">Guest checkout. The payable amount is recalculated on the server from the demo price list. The buttons below do not charge a card.</p>
      <CheckoutForm />
    </main>
  );
}
