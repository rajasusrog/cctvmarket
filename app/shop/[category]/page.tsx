import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categories, filterCatalog, getCategory } from "@/lib/catalog";
import { readParam } from "@/lib/params";
import { ShopListing } from "@/components/shop-listing";

export function generateStaticParams() {
  return categories.map((category) => ({ category: category.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const record = getCategory(category);
  if (!record) return { title: "Category" };
  return {
    title: record.label,
    description: record.blurb,
    alternates: { canonical: `/shop/${record.id}` },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { category } = await params;
  const record = getCategory(category);
  if (!record) notFound();
  const read = await readParam(searchParams);
  const current = { tech: read("tech"), application: read("application"), sort: read("sort"), category };
  return (
    <ShopListing
      title={record.label}
      description={record.blurb}
      products={filterCatalog(current)}
      action={`/shop/${record.id}`}
      current={current}
      crumbs={[{ href: "/", label: "Home" }, { href: "/shop", label: "Shop" }, { label: record.label }]}
    />
  );
}
