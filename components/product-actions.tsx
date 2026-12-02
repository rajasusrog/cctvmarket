"use client";

import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { GST_NOTE, INSTALL_SCOPE, RETURNS_SUMMARY, SHIPPING_NOTE } from "@/lib/copy";
import { formatInr, incGst, shippingPreview } from "@/lib/pricing";
import { useStore } from "@/components/providers";

export function ProductActions({ product }: { product: Product }) {
  const { add, toggleCompare, compare } = useStore();
  const [pin, setPin] = useState("");
  const [shipping, setShipping] = useState<string>("");
  const price = incGst(product.priceInr, product.gstRate);
  const available = product.demoQty > 0;

  return (
    <div className="buy panel">
      <p className="tag">Demo data</p>
      <p className="model">{product.model}</p>
      <p className="price">{formatInr(price)}</p>
      <p className="caption">
        {formatInr(product.priceInr)} before demo GST. {GST_NOTE}
      </p>
      <p>{available ? `Demo quantity on file: ${product.demoQty}. Not a warehouse feed.` : "Not available in the demo catalogue."}</p>
      <button type="button" className="btn primary" disabled={!available} onClick={() => add(product.slug, 1)}>
        Add to cart
      </button>
      <button type="button" className="btn" aria-pressed={compare.includes(product.slug)} onClick={() => toggleCompare(product.slug)}>
        {compare.includes(product.slug) ? "Remove from compare" : "Add to compare"}
      </button>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const result = shippingPreview(pin.trim(), price);
          setShipping(result.ok ? `${formatInr(result.charge)} shipping on this single demo price. ${result.note}` : result.message);
        }}
      >
        <label htmlFor="pin">
          PIN code
          <input id="pin" inputMode="numeric" autoComplete="postal-code" value={pin} onChange={(event) => setPin(event.target.value)} placeholder="560001" />
        </label>
        <button className="btn" type="submit" style={{ marginTop: 8 }}>
          Check demo shipping
        </button>
      </form>
      {shipping && <p className="note">{shipping}</p>}
      <p className="note">{SHIPPING_NOTE}</p>
      <p className="note">{INSTALL_SCOPE}</p>
      <p className="note">{RETURNS_SUMMARY}</p>
    </div>
  );
}
