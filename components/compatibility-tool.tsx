"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { products } from "@/lib/catalog";
import { DEMO_RULES, checkCompatibility, compatibilityPresets, type Line } from "@/lib/tools";

export function CompatibilityTool({ initialLines }: { initialLines: Line[] }) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>(initialLines);
  const [camera, setCamera] = useState("bullet-outdoor-4mp-poe");
  const [recorder, setRecorder] = useState("nvr-4-poe");
  const check = useMemo(() => checkCompatibility(lines), [lines]);
  const cameras = products.filter((product) => product.category === "cameras");
  const recorders = products.filter((product) => product.category === "recorders");

  function add(slug: string) {
    setLines((current) => {
      const existing = current.find((line) => line.slug === slug);
      if (existing) return current.map((line) => (line.slug === slug ? { ...line, qty: line.qty + 1 } : line));
      return [...current, { slug, qty: 1 }];
    });
  }

  return (
    <div className="split">
      <div className="panel">
        <div className="chip-row">
          {compatibilityPresets.map((preset) => (
            <button key={preset.id} type="button" className="chip" onClick={() => setLines(preset.lines)}>
              {preset.label}
            </button>
          ))}
        </div>
        <div className="inline-row" style={{ marginTop: 12 }}>
          <select aria-label="Camera" value={camera} onChange={(event) => setCamera(event.target.value)}>
            {cameras.map((product) => (
              <option key={product.slug} value={product.slug}>
                {product.model}
              </option>
            ))}
          </select>
          <button type="button" className="btn" onClick={() => add(camera)}>
            Add camera
          </button>
        </div>
        <div className="inline-row">
          <select aria-label="Recorder" value={recorder} onChange={(event) => setRecorder(event.target.value)}>
            {recorders.map((product) => (
              <option key={product.slug} value={product.slug}>
                {product.model}
              </option>
            ))}
          </select>
          <button type="button" className="btn" onClick={() => add(recorder)}>
            Add recorder
          </button>
        </div>
        <ul className="issues">
          {lines.map((line) => (
            <li key={line.slug}>
              {line.slug} × {line.qty}{" "}
              <button type="button" className="btn small" onClick={() => setLines(lines.filter((item) => item.slug !== line.slug))}>
                Remove
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="btn"
          onClick={() => {
            sessionStorage.setItem("cctvmarket-kit", JSON.stringify(lines));
            router.push("/kit");
          }}
        >
          Edit this list in the kit builder
        </button>
      </div>
      <aside className="summary-card">
        <p className={`status status-${check.status}`}>
          {check.status === "verified" ? "Verified under the demo rules" : check.status === "conflict" ? "Conflict under the demo rules" : "Needs confirmation"}
        </p>
        <ul className="issues">
          {check.issues.map((issue) => (
            <li key={issue.code + issue.message}>{issue.message}</li>
          ))}
        </ul>
        <h2>Rules used</h2>
        <ul className="issues">
          {DEMO_RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
