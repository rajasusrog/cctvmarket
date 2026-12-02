"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { GST_NOTE, SHIPPING_NOTE } from "@/lib/copy";
import { formatInr, quoteCart } from "@/lib/pricing";
import { useStore } from "@/components/providers";

export function CheckoutForm() {
  const { cart, clear } = useStore();
  const router = useRouter();
  const [pin, setPin] = useState("560001");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, setPending] = useState<"pay-test" | "fail-test" | null>(null);
  const preview = useMemo(() => quoteCart(cart, pin.trim()), [cart, pin]);

  async function submit(action: "pay-test" | "fail-test") {
    setPending(action);
    setErrors([]);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, items: cart, pin: pin.trim(), name, email, phone, address, city }),
      });
      const body = (await response.json()) as {
        errors?: string[];
        error?: string;
        message?: string;
        status?: string;
        receipt?: unknown;
      };
      if (!response.ok) {
        setErrors(body.errors ?? [body.error ?? "Checkout could not be completed."]);
        return;
      }
      if (action === "fail-test") {
        setErrors([body.message ?? "Payment was not completed. The cart is unchanged. No money was collected."]);
        return;
      }
      sessionStorage.setItem("cctvmarket-receipt", JSON.stringify(body.receipt));
      clear();
      router.push("/checkout/result");
    } catch {
      setErrors(["The payment request did not finish. The cart is unchanged. No money was collected."]);
    } finally {
      setPending(null);
    }
  }

  if (!cart.length) {
    return (
      <p>
        The cart is empty. <a href="/shop">Shop the demo catalogue</a>.
      </p>
    );
  }

  return (
    <div className="split">
      <form
        className="panel"
        onSubmit={(event) => {
          event.preventDefault();
          void submit("pay-test");
        }}
      >
        <label>
          Name
          <input value={name} autoComplete="name" onChange={(event) => setName(event.target.value)} required />
        </label>
        <label>
          Email
          <input type="email" value={email} autoComplete="email" onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>
          Phone
          <input value={phone} autoComplete="tel" inputMode="tel" onChange={(event) => setPhone(event.target.value)} required />
        </label>
        <label>
          Address
          <textarea value={address} autoComplete="street-address" onChange={(event) => setAddress(event.target.value)} required />
        </label>
        <label>
          City
          <input value={city} autoComplete="address-level2" onChange={(event) => setCity(event.target.value)} required />
        </label>
        <label>
          PIN code
          <input value={pin} inputMode="numeric" autoComplete="postal-code" onChange={(event) => setPin(event.target.value)} required />
        </label>
        {errors.map((error) => (
          <p key={error} className="note">
            {error}
          </p>
        ))}
        <div className="actions">
          <button className="btn primary" type="submit" disabled={!preview.ok || pending !== null}>
            {pending === "pay-test" ? "Recording test payment…" : "Complete test payment"}
          </button>
          <button className="btn" type="button" disabled={!preview.ok || pending !== null} onClick={() => void submit("fail-test")}>
            Simulate failed payment
          </button>
        </div>
        <p className="caption">Test payment only. No money is collected. A failed attempt leaves this cart as it is.</p>
      </form>
      <aside className="summary-card">
        <h2>Preview total</h2>
        {preview.ok ? (
          <>
            <ul className="issues">
              {preview.quote.items.map((item) => (
                <li key={item.slug}>
                  {item.model} × {item.qty}: {formatInr(item.incGst)}
                </li>
              ))}
            </ul>
            <p>Goods before tax {formatInr(preview.quote.goodsExGst)}</p>
            <p>Demo GST {formatInr(preview.quote.gst)}</p>
            <p>Demo shipping {formatInr(preview.quote.shippingInr)}</p>
            <p className="price">Payable {formatInr(preview.quote.payableInr)}</p>
            <p className="caption">The test payment asks the server to recalculate this figure. The receipt shows the server total.</p>
          </>
        ) : (
          <ul className="issues">
            {preview.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}
        <p className="note">{GST_NOTE}</p>
        <p className="note">{SHIPPING_NOTE}</p>
      </aside>
    </div>
  );
}
