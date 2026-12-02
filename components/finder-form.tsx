"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { finderBudgets, recommendSetup, type FinderInput } from "@/lib/tools";
import { formatInr } from "@/lib/pricing";
import { KitEditor } from "@/components/kit-editor";

const properties: FinderInput["property"][] = ["home", "shop", "apartment", "installer"];
const goals: FinderInput["goal"][] = ["entrance", "indoor", "perimeter", "overview"];
const counts: FinderInput["cameras"][] = [2, 4, 8];
const cables: FinderInput["cabling"][] = ["ethernet", "coax", "none", "unsure"];

export function FinderForm({ initialProperty }: { initialProperty?: string }) {
  const router = useRouter();
  const [input, setInput] = useState<FinderInput>({
    property: properties.includes(initialProperty as FinderInput["property"]) ? (initialProperty as FinderInput["property"]) : "home",
    goal: "entrance",
    cameras: 2,
    cabling: "ethernet",
    budget: "15-40",
  });
  const [active, setActive] = useState<FinderInput | null>(null);
  const result = useMemo(() => (active ? recommendSetup(active) : null), [active]);

  function suggest(next: FinderInput) {
    const recommendation = recommendSetup(next);
    sessionStorage.setItem("cctvmarket-kit", JSON.stringify(recommendation.lines));
    sessionStorage.setItem("cctvmarket-kit-note", recommendation.openQuestions.join(" "));
    setActive(next);
  }

  return (
    <div>
      <fieldset className="panel">
        <legend>Property</legend>
        <div className="chip-row">
          {properties.map((value) => (
            <button key={value} type="button" className="chip" aria-pressed={input.property === value} onClick={() => setInput({ ...input, property: value })}>
              {value}
            </button>
          ))}
        </div>
        <p>Viewing goal</p>
        <div className="chip-row">
          {goals.map((value) => (
            <button key={value} type="button" className="chip" aria-pressed={input.goal === value} onClick={() => setInput({ ...input, goal: value })}>
              {value}
            </button>
          ))}
        </div>
        <p>Camera count</p>
        <div className="chip-row">
          {counts.map((value) => (
            <button key={value} type="button" className="chip" aria-pressed={input.cameras === value} onClick={() => setInput({ ...input, cameras: value })}>
              {value}
            </button>
          ))}
        </div>
        <p>Existing cabling</p>
        <div className="chip-row">
          {cables.map((value) => (
            <button key={value} type="button" className="chip" aria-pressed={input.cabling === value} onClick={() => setInput({ ...input, cabling: value })}>
              {value}
            </button>
          ))}
        </div>
        <label htmlFor="budget">
          Budget band you chose
          <select id="budget" value={input.budget} onChange={(event) => setInput({ ...input, budget: event.target.value as FinderInput["budget"] })}>
            {finderBudgets.map((band) => (
              <option key={band.id} value={band.id}>
                {band.label}
              </option>
            ))}
          </select>
        </label>
        <p className="caption">The band is your answer. It is not a claim about typical prices.</p>
        <div className="actions">
          <button type="button" className="btn primary" onClick={() => suggest(input)}>
            Suggest a setup
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              const shop: FinderInput = { property: "shop", goal: "entrance", cameras: 4, cabling: "ethernet", budget: "40-80" };
              setInput(shop);
              suggest(shop);
            }}
          >
            Use the four-camera shop example
          </button>
        </div>
      </fieldset>
      {result && (
        <div className="section">
          <h2>Suggested list</h2>
          {result.reasons.map((reason) => (
            <p key={reason.title}>
              <strong>{reason.title}. </strong>
              {reason.text}
            </p>
          ))}
          <p className={result.overBudget ? "note" : "caption"}>
            Placeholder total including demo GST: {formatInr(result.totals.incGst)}. Your band goes up to {formatInr(result.ceiling)}.
            {result.overBudget ? " This list is above that band. Remove a line before you treat it as affordable. Nothing is in the cart yet." : ""}
          </p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              sessionStorage.setItem("cctvmarket-kit", JSON.stringify(result.lines));
              router.push("/kit");
            }}
          >
            Open in the kit builder
          </button>
          <div style={{ marginTop: 18 }}>
            <KitEditor key={result.lines.map((line) => `${line.slug}:${line.qty}`).join("|")} initialLines={result.lines} />
          </div>
        </div>
      )}
    </div>
  );
}
