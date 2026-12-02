"use client";

import { useMemo, useState } from "react";
import { estimateRetention, formatDays, retentionAssumptions, type RetentionInput } from "@/lib/tools";

export function CalculatorTool({ initial }: { initial: RetentionInput }) {
  const [input, setInput] = useState(initial);
  const result = useMemo(() => estimateRetention(input), [input]);
  const assumptions = retentionAssumptions(result);

  function setNumber(key: keyof RetentionInput, raw: string) {
    setInput((current) => ({ ...current, [key]: Number(raw) }));
  }

  return (
    <div className="split">
      <form className="panel" onSubmit={(event) => event.preventDefault()}>
        <label>
          Cameras
          <input type="number" min={1} max={64} value={input.cameras} onChange={(event) => setNumber("cameras", event.target.value)} />
        </label>
        <label>
          Bitrate, Mbps, each camera
          <input type="number" min={0.5} max={20} step={0.5} value={input.bitrateMbps} onChange={(event) => setNumber("bitrateMbps", event.target.value)} />
        </label>
        <label>
          Recording hours per day
          <input type="number" min={1} max={24} value={input.hoursPerDay} onChange={(event) => setNumber("hoursPerDay", event.target.value)} />
        </label>
        <label>
          Drive size, TB
          <input type="number" min={0.5} max={20} step={0.5} value={input.driveTb} onChange={(event) => setNumber("driveTb", event.target.value)} />
        </label>
        <label>
          Usable percent
          <input
            type="number"
            min={50}
            max={100}
            value={Math.round(input.usableFraction * 100)}
            onChange={(event) => setInput((current) => ({ ...current, usableFraction: Number(event.target.value) / 100 }))}
          />
        </label>
      </form>
      <aside className="summary-card">
        <h2>{formatDays(result.days)}</h2>
        <p>
          About {result.gbPerDay.toFixed(1)} GB per day across the cameras. Usable space in this sum: {result.usableGb.toFixed(0)} GB.
        </p>
        <p>For 30 days at these assumptions, the drive would need about {result.driveTbFor30.toFixed(2)} TB before the usable-percent cut.</p>
        <p>Each camera-day is bitrate × hours × 3600 ÷ 8 ÷ 1024 gigabytes. Days are usable gigabytes divided by the daily total.</p>
        <div className="assumptions">
          <strong>Assumptions</strong>
          <ul className="issues">
            {assumptions.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
