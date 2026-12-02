"use client";

import { useEffect, useState } from "react";
import { formatInr, type Quote } from "@/lib/pricing";

type Receipt = {
  ref: string;
  createdAt: string;
  message: string;
  payment: { mode: string; note: string };
  customer: { name: string; email: string; phone: string; address: string; city: string };
  quote: Quote;
};

export function ReceiptView() {
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  useEffect(() => {
    const raw = sessionStorage.getItem("cctvmarket-receipt");
    if (!raw) return;
    try {
      setReceipt(JSON.parse(raw) as Receipt);
    } catch {
      setReceipt(null);
    }
  }, []);

  if (!receipt) {
    return <p>No test order is stored in this browser. Orders are not saved on the server in this milestone.</p>;
  }

  return (
    <article className="panel">
      <p className="tag">Demo confirmation</p>
      <h2>{receipt.ref}</h2>
      <p>{receipt.message}</p>
      <p>{receipt.payment.note}</p>
      <p>
        {receipt.customer.name}, {receipt.customer.city}, {receipt.quote.pin}
      </p>
      <ul className="issues">
        {receipt.quote.items.map((item) => (
          <li key={item.slug}>
            {item.model} × {item.qty}: {formatInr(item.incGst)}
          </li>
        ))}
      </ul>
      <p>Demo GST {formatInr(receipt.quote.gst)}</p>
      <p>Demo shipping {formatInr(receipt.quote.shippingInr)}</p>
      <p className="price">Server total {formatInr(receipt.quote.payableInr)}</p>
      <p className="caption">This is not a tax invoice. Closing this browser profile can remove the confirmation.</p>
      <button type="button" className="btn" onClick={() => window.print()}>
        Print
      </button>
    </article>
  );
}
