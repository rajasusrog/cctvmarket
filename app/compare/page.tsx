import type { Metadata } from "next";
import { readParam } from "@/lib/params";
import { CompareTool } from "@/components/compare-tool";

export const metadata: Metadata = {
  title: "Compare",
  description: "Compare up to three demo products. Missing specifications stay unknown.",
};

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const read = await readParam(searchParams);
  const ids = (read("ids") ?? "").split(",").map((id) => id.trim()).filter(Boolean).slice(0, 3);
  return (
    <main id="main" className="wrap section">
      <h1>Compare what matters</h1>
      <p className="lede">Up to three models. Night imaging, field of view, weather, audio, and warranty are shown only when the sample card lists them.</p>
      <CompareTool initialIds={ids} />
    </main>
  );
}
