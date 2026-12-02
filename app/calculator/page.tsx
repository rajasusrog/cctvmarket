import type { Metadata } from "next";
import { readParam } from "@/lib/params";
import { CalculatorTool } from "@/components/calculator-tool";

export const metadata: Metadata = {
  title: "Recording days",
  description: "Estimate how long a drive may last from camera count, bitrate, hours, and usable capacity.",
};

export default async function CalculatorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const read = await readParam(searchParams);
  const number = (key: string, fallback: number) => {
    const value = Number(read(key));
    return Number.isFinite(value) && value > 0 ? value : fallback;
  };
  return (
    <main id="main" className="wrap section">
      <h1>Recording days</h1>
      <p className="lede">Change the assumptions and read them beside the estimate. This does not measure a camera.</p>
      <CalculatorTool
        initial={{
          cameras: number("cameras", 4),
          bitrateMbps: number("bitrate", 4),
          hoursPerDay: number("hours", 24),
          driveTb: number("drive", 2),
          usableFraction: number("usable", 90) / 100,
        }}
      />
    </main>
  );
}
