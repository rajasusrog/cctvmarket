import type { Metadata } from "next";
import { filterCatalog } from "@/lib/catalog";
import { readParam } from "@/lib/params";
import { ShopListing } from "@/components/shop-listing";

export const metadata: Metadata = {
  title: "Shop",
  description: "Sample CCTV catalogue: cameras, recorders, kits, storage, PoE, power, cables, and accessories.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const read = await readParam(searchParams);
  const current = { tech: read("tech"), application: read("application"), sort: read("sort") };
  const items = filterCatalog(current);
  return (
    <ShopListing
      title="Shop the sample catalogue"
      description="Every model on this page is demo data. Specifications are sample-card text, not test reports."
      products={items}
      action="/shop"
      current={current}
      crumbs={[{ href: "/", label: "Home" }, { label: "Shop" }]}
    />
  );
}
