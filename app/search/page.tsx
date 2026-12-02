import type { Metadata } from "next";
import { filterCatalog, searchProducts } from "@/lib/catalog";
import { readParam } from "@/lib/params";
import { ShopListing } from "@/components/shop-listing";

export const metadata: Metadata = {
  title: "Search",
  description: "Search the demo catalogue by model number or plain language.",
  robots: { index: false, follow: false },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const read = await readParam(searchParams);
  const q = read("q") ?? "";
  const current = { tech: read("tech"), application: read("application"), sort: read("sort"), q };
  const searched = q.trim() ? searchProducts(q) : { total: 0, items: [] };
  let items = searched.items;
  if (current.tech) items = items.filter((product) => product.tech === current.tech);
  if (current.application) items = items.filter((product) => product.applications.includes(current.application as never));
  if (current.sort && current.sort !== "featured") {
    const allowed = new Set(items.map((product) => product.slug));
    items = filterCatalog(current).filter((product) => allowed.has(product.slug));
  }
  const description = q.trim()
    ? searched.total > items.length
      ? `Showing ${items.length} of ${searched.total} sample matches for “${q}”.`
      : `${items.length} sample match${items.length === 1 ? "" : "es"} for “${q}”.`
    : "Try a model such as CM-NVR-4P, or a phrase such as outdoor PoE camera.";
  return (
    <ShopListing
      title="Search"
      description={description}
      products={items}
      action="/search"
      current={current}
      crumbs={[{ href: "/", label: "Home" }, { label: "Search" }]}
    />
  );
}
