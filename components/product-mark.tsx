import type { CategoryId } from "@/lib/catalog";

export function ProductMark({ category, model }: { category: CategoryId; model: string }) {
  return (
    <svg className="mark" viewBox="0 0 320 120" role="img" aria-label={`Illustration for demo model ${model}. Not a product photograph.`}>
      <rect width="320" height="120" fill="#efe8dc" />
      {category === "cameras" && (
        <g>
          <rect x="70" y="48" width="120" height="28" rx="14" fill="#2c2e2d" />
          <circle cx="196" cy="62" r="16" fill="#10241c" />
          <circle cx="190" cy="56" r="4" fill="#d7efe4" />
        </g>
      )}
      {category === "recorders" && <rect x="78" y="36" width="150" height="52" rx="6" fill="#2c2e2d" />}
      {category === "kits" && (
        <g>
          <rect x="60" y="40" width="70" height="40" rx="8" fill="#2c2e2d" />
          <rect x="150" y="34" width="90" height="52" rx="6" fill="#3a3834" />
        </g>
      )}
      {category === "storage" && <rect x="110" y="42" width="90" height="36" rx="4" fill="#3a3834" />}
      {(category === "poe" || category === "power") && <rect x="90" y="38" width="130" height="46" rx="4" fill="#24312b" />}
      {category === "cables" && <circle cx="160" cy="60" r="28" fill="none" stroke="#2c2e2d" strokeWidth="8" />}
      {category === "accessories" && <rect x="120" y="50" width="80" height="10" fill="#2c2e2d" />}
    </svg>
  );
}
