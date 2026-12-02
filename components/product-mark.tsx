import type { CategoryId } from "@/lib/catalog";

export function ProductMark({ category, model }: { category: CategoryId; model: string }) {
  const id = model.replace(/[^a-z0-9]/gi, "");
  return (
    <svg className="mark" viewBox="0 0 640 360" role="img" aria-label={`Illustration for demo model ${model}. Not a product photograph.`}>
      <defs>
        <linearGradient id={`m-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3c403e" />
          <stop offset="100%" stopColor="#141615" />
        </linearGradient>
        <radialGradient id={`g-${id}`} cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#e9fff4" />
          <stop offset="22%" stopColor="#1d4a36" />
          <stop offset="100%" stopColor="#050807" />
        </radialGradient>
      </defs>
      <rect width="640" height="360" fill="#171614" />
      <ellipse cx="320" cy="300" rx="180" ry="16" fill="#000" opacity="0.35" />
      {category === "cameras" && (
        <g>
          <rect x="150" y="168" width="220" height="46" rx="23" fill={`url(#m-${id})`} />
          <rect x="120" y="150" width="90" height="10" rx="2" fill="#101110" />
          <circle cx="390" cy="191" r="34" fill={`url(#g-${id})`} />
          <circle cx="378" cy="178" r="7" fill="#f4fff8" opacity="0.75" />
        </g>
      )}
      {category === "recorders" && (
        <g>
          <rect x="150" y="100" width="340" height="150" rx="10" fill={`url(#m-${id})`} />
          <rect x="178" y="128" width="120" height="70" rx="4" fill="#0c1a14" />
          <circle cx="430" cy="176" r="8" fill="#1f8a4c" />
        </g>
      )}
      {category === "kits" && (
        <g>
          <rect x="120" y="130" width="180" height="40" rx="20" fill={`url(#m-${id})`} />
          <circle cx="280" cy="150" r="18" fill={`url(#g-${id})`} />
          <rect x="320" y="110" width="200" height="100" rx="8" fill="#242726" />
        </g>
      )}
      {category === "storage" && <rect x="210" y="130" width="220" height="80" rx="8" fill={`url(#m-${id})`} />}
      {(category === "poe" || category === "power") && (
        <rect x="160" y="120" width="320" height="110" rx="8" fill="#1c2822" />
      )}
      {category === "cables" && <circle cx="320" cy="175" r="70" fill="none" stroke="#d7efe0" strokeWidth="10" />}
      {category === "accessories" && <rect x="180" y="168" width="280" height="16" rx="3" fill={`url(#m-${id})`} />}
    </svg>
  );
}
