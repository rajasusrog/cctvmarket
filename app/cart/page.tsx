"use client";

import Link from "next/link";
import { getProduct } from "@/lib/catalog";
import { formatInr, incGst } from "@/lib/pricing";
import { useStore } from "@/components/providers";

export default function CartPage() {
  const { cart, setQty, remove } = useStore();
  return (
    <main id="main" className="wrap section">
      <h1>Cart</h1>
      <p className="lede">Guest checkout uses the demo price list. Quantities are not reserved.</p>
      {cart.length === 0 ? (
        <p>
          The cart is empty. <Link href="/shop">Browse the sample catalogue</Link>.
        </p>
      ) : (
        <>
          <ul className="issues">
            {cart.map((line) => {
              const product = getProduct(line.slug);
              if (!product) return null;
              return (
                <li key={line.slug}>
                  <Link href={`/product/${product.slug}`}>
                    {product.model} {product.name}
                  </Link>
                  <div className="qty">
                    <button type="button" aria-label={`Reduce ${product.model}`} onClick={() => setQty(line.slug, line.qty - 1)}>
                      −
                    </button>
                    <span>{line.qty}</span>
                    <button type="button" aria-label={`Increase ${product.model}`} onClick={() => setQty(line.slug, line.qty + 1)}>
                      +
                    </button>
                    <span>{formatInr(incGst(product.priceInr, product.gstRate) * line.qty)}</span>
                    <button type="button" className="btn small" onClick={() => remove(line.slug)}>
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <Link className="btn primary" href="/checkout">
            Checkout
          </Link>
        </>
      )}
    </main>
  );
}
