"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getProduct } from "@/lib/catalog";
import { formatInr } from "@/lib/pricing";
import {
  addableProducts,
  checkCompatibility,
  formatDays,
  goodsTotal,
  kitGaps,
  sceneById,
  selectionRetention,
  type Line,
} from "@/lib/tools";
import { useStore } from "@/components/providers";

export function KitEditor({ initialLines, scene }: { initialLines: Line[]; scene?: string }) {
  const { addMany } = useStore();
  const [lines, setLines] = useState<Line[]>(initialLines);
  const [ready, setReady] = useState(false);
  const [pick, setPick] = useState("");
  const [ack, setAck] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    const fromScene = scene ? sceneById(scene)?.lines : undefined;
    if (fromScene) {
      setLines(fromScene);
    } else {
      const saved = sessionStorage.getItem("cctvmarket-kit");
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as Line[];
          if (Array.isArray(parsed) && parsed.length) setLines(parsed);
        } catch {
          /* keep the server seed */
        }
      }
    }
    setNote(sessionStorage.getItem("cctvmarket-kit-note") ?? "");
    setReady(true);
  }, [scene]);

  useEffect(() => {
    if (!ready) return;
    sessionStorage.setItem("cctvmarket-kit", JSON.stringify(lines));
    setAck(false);
  }, [lines, ready]);

  const check = useMemo(() => checkCompatibility(lines), [lines]);
  const gaps = useMemo(() => kitGaps(lines), [lines]);
  const totals = useMemo(() => goodsTotal(lines), [lines]);
  const retention = useMemo(() => selectionRetention(lines), [lines]);
  const blocked = check.status !== "verified" && !ack;

  function updateQty(slug: string, qty: number) {
    setLines((current) => (qty < 1 ? current.filter((line) => line.slug !== slug) : current.map((line) => (line.slug === slug ? { ...line, qty } : line))));
  }

  return (
    <div className="kit-layout">
      <div>
        {note && (
          <p className="note">
            {note}{" "}
            <button
              type="button"
              className="btn small"
              onClick={() => {
                sessionStorage.removeItem("cctvmarket-kit-note");
                setNote("");
              }}
            >
              Dismiss
            </button>
          </p>
        )}
        {lines.length === 0 && <p>Add products, or start from an illustrated view on the homepage.</p>}
        <ul className="issues">
          {lines.map((line) => {
            const product = getProduct(line.slug);
            if (!product) return null;
            return (
              <li key={line.slug} className="line">
                <div>
                  <Link href={`/product/${product.slug}`}>
                    <span className="model">{product.model}</span> {product.name}
                  </Link>
                  <p className="caption">{formatInr(product.priceInr)} before demo GST, each.</p>
                </div>
                <div className="qty">
                  <button type="button" aria-label={`Reduce ${product.model}`} onClick={() => updateQty(line.slug, line.qty - 1)}>
                    −
                  </button>
                  <span>{line.qty}</span>
                  <button type="button" aria-label={`Increase ${product.model}`} onClick={() => updateQty(line.slug, line.qty + 1)}>
                    +
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="inline-row" style={{ marginTop: 12 }}>
          <label className="sr" htmlFor="add-product">
            Add a product
          </label>
          <select id="add-product" value={pick} onChange={(event) => setPick(event.target.value)}>
            <option value="">Add a product</option>
            {addableProducts().map((product) => (
              <option key={product.slug} value={product.slug}>
                {product.model} — {product.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn"
            onClick={() => {
              if (!pick) return;
              setLines((current) => {
                const existing = current.find((line) => line.slug === pick);
                if (existing) return current.map((line) => (line.slug === pick ? { ...line, qty: line.qty + 1 } : line));
                return [...current, { slug: pick, qty: 1 }];
              });
              setPick("");
            }}
          >
            Add
          </button>
        </div>
      </div>
      <aside className="summary-card">
        <h2>Running total</h2>
        <p className="price">{formatInr(totals.incGst)}</p>
        <p className="caption">
          {formatInr(totals.exGst)} before tax, {formatInr(totals.gst)} demo GST. Shipping is added at checkout. Kit prices that are bundles are expanded into parts here.
        </p>
        <h3>Recording estimate</h3>
        <p>{retention.driveTb > 0 && retention.cameraCount > 0 ? formatDays(retention.estimate.days) : "Add cameras and a drive to estimate days."}</p>
        <ul className="issues">
          {retention.notes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>
          <Link href={`/calculator?cameras=${retention.cameraCount || 4}&bitrate=${retention.bitrate}&hours=24&drive=${retention.driveTb || 2}&usable=90`}>
            Change the assumptions
          </Link>
        </p>
        <h3>Missing from this list</h3>
        <ul className="issues">
          {gaps.map((gap) => (
            <li key={gap}>{gap}</li>
          ))}
        </ul>
        <p className={`status status-${check.status}`}>
          {check.status === "verified" ? "Demo rules: match" : check.status === "conflict" ? "Demo rules: conflict" : "Demo rules: needs confirmation"}
        </p>
        <ul className="issues">
          {check.issues.map((issue) => (
            <li key={issue.code + issue.message}>{issue.message}</li>
          ))}
        </ul>
        {check.status !== "verified" && (
          <label className="check">
            <input type="checkbox" checked={ack} onChange={(event) => setAck(event.target.checked)} />
            <span>I have read the compatibility result. It is not a manufacturer approval.</span>
          </label>
        )}
        <button type="button" className="btn primary" disabled={!lines.length || blocked} onClick={() => addMany(lines)}>
          Add this list to the cart
        </button>
      </aside>
    </div>
  );
}
