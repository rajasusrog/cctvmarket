"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getProduct, products, type Product } from "@/lib/catalog";
import { formatInr, incGst } from "@/lib/pricing";
import { compareFields } from "@/lib/tools";
import { WARRANTY_UNKNOWN } from "@/lib/copy";
import { useStore } from "@/components/providers";

export function CompareTool({ initialIds }: { initialIds: string[] }) {
  const { compare, toggleCompare } = useStore();
  const [pick, setPick] = useState("");
  const [ids, setIds] = useState<string[]>(initialIds.slice(0, 3));

  useEffect(() => {
    if (initialIds.length) return;
    const saved = localStorage.getItem("cctvmarket-compare");
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved) as string[];
      if (Array.isArray(parsed)) setIds(parsed.slice(0, 3));
    } catch {
      /* ignore */
    }
  }, [initialIds.length]);

  useEffect(() => {
    if (compare.length) setIds(compare.slice(0, 3));
  }, [compare]);

  const selected = ids.map((id) => getProduct(id)).filter((product): product is Product => Boolean(product));

  function valueFor(product: Product, index: number) {
    const field = compareFields[index];
    return field.format ? field.format(product) : null;
  }

  return (
    <div>
      <div className="inline-row">
        <select aria-label="Add a product to compare" value={pick} onChange={(event) => setPick(event.target.value)}>
          <option value="">Choose a model</option>
          {products.map((product) => (
            <option key={product.slug} value={product.slug}>
              {product.model}
            </option>
          ))}
        </select>
        <button type="button" className="btn" onClick={() => pick && toggleCompare(pick)}>
          Add
        </button>
      </div>
      {selected.length === 0 ? (
        <p>Choose up to three models. Empty specifications stay marked unknown.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table className="spec-table">
            <thead>
              <tr>
                <th>Spec</th>
                {selected.map((product) => (
                  <th key={product.slug}>
                    <Link href={`/product/${product.slug}`}>{product.model}</Link>
                    <div>
                      <button type="button" className="btn small" onClick={() => toggleCompare(product.slug)}>
                        Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Price including demo GST</th>
                {selected.map((product) => (
                  <td key={product.slug}>{formatInr(incGst(product.priceInr, product.gstRate))}</td>
                ))}
              </tr>
              {compareFields.map((field, index) => {
                const values = selected.map((product) => valueFor(product, index) ?? "Unknown");
                const differs = new Set(values).size > 1;
                return (
                  <tr key={field.label} className={differs ? "diff" : undefined}>
                    <th>{field.label}</th>
                    {values.map((value, valueIndex) => (
                      <td key={selected[valueIndex].slug} className={value === "Unknown" ? "unknown" : undefined}>
                        {value === "Unknown" && field.label === "Warranty" ? WARRANTY_UNKNOWN : value}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="caption">Highlighted rows are not the same. Unknown means the sample card does not list it. Nothing here is a test result.</p>
        </div>
      )}
    </div>
  );
}
