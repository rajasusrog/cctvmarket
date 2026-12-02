import type { Metadata } from "next";
import { readParam } from "@/lib/params";
import { sceneById } from "@/lib/tools";
import { KitEditor } from "@/components/kit-editor";

export const metadata: Metadata = {
  title: "Kit builder",
  description: "Build a bill of cameras, recorder, storage, power, and cable, with a running total and a recording estimate.",
};

export default async function KitPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const read = await readParam(searchParams);
  const scene = read("scene");
  const initial = sceneById(scene)?.lines ?? [];
  return (
    <main id="main" className="wrap section">
      <h1>Kit builder</h1>
      <p className="lede">
        Add cameras, a recorder, storage, power, and cable. Missing pieces stay listed. The total is the sum of demo prices. Recording days sit beside that total, with the assumptions one click away.
      </p>
      <KitEditor initialLines={initial} scene={scene} />
    </main>
  );
}
