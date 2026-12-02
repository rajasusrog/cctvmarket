import type { Metadata } from "next";
import { readParam } from "@/lib/params";
import { CompatibilityTool } from "@/components/compatibility-tool";
import type { Line } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Compatibility check",
  description: "Check cameras and recorders against the demo rules before checkout.",
};

function parseLines(value: string | undefined): Line[] {
  if (!value) return [];
  return value
    .split(",")
    .map((part) => {
      const [slug, qty] = part.split(":");
      return { slug: slug?.trim() ?? "", qty: Number(qty || 1) };
    })
    .filter((line) => line.slug);
}

export default async function CompatibilityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const read = await readParam(searchParams);
  return (
    <main id="main" className="wrap section">
      <h1>Compatibility check</h1>
      <p className="lede">
        The result is a verified demo-rule match, a known conflict, or a combination that still needs confirmation. It is not a manufacturer approval. You can share this page by copying the address after you build a list in the kit builder.
      </p>
      <CompatibilityTool initialLines={parseLines(read("lines"))} />
    </main>
  );
}
