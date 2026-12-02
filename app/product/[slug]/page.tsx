import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategory, getProduct, products, techLabel, type Product } from "@/lib/catalog";
import { WARRANTY_UNKNOWN } from "@/lib/copy";
import { ProductMark } from "@/components/product-mark";
import { ProductActions } from "@/components/product-actions";
import { Breadcrumbs } from "@/components/shop-listing";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Product" };
  return {
    title: `${product.name} (${product.model})`,
    description: product.summary,
    alternates: { canonical: `/product/${product.slug}` },
  };
}

function rows(product: Product) {
  return [
    ["Model", product.model],
    ["Technology", techLabel(product.tech)],
    ["Resolution", product.cameraMp ? `${product.cameraMp} MP on the sample card` : product.maxCameraMp ? `Recorder maximum ${product.maxCameraMp} MP on the sample card` : product.capacityTb ? `${product.capacityTb} TB on the sample card` : null],
    ["Channels", product.channels ? String(product.channels) : null],
    ["PoE", product.category === "cameras" ? (product.poe ? "Lists PoE. Wattage is not on the card." : "Does not list PoE") : product.poePorts ? `${product.poePorts} PoE ports on the sample card. Wattage is not listed.` : null],
    ["Night imaging", product.night],
    ["Field of view", product.fov],
    ["Weather rating", product.weather],
    ["Audio", product.audio],
    ["Warranty", product.warranty ?? WARRANTY_UNKNOWN],
    ["Planning bitrate", product.bitrateMbps ? `${product.bitrateMbps} Mbps used by the calculator. Not a measurement.` : null],
  ] as const;
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const category = getCategory(product.category);
  const compatHref =
    product.category === "recorders" ? `/compatibility?lines=${product.slug}:1` : product.category === "cameras" ? `/compatibility?lines=${product.slug}:1` : "/compatibility";

  return (
    <main id="main" className="wrap section">
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/shop", label: "Shop" },
          { href: `/shop/${product.category}`, label: category?.label ?? product.category },
          { label: product.model },
        ]}
      />
      <div className="product">
        <div>
          <ProductMark category={product.category} model={product.model} />
          <h1>{product.name}</h1>
          <p className="lede">{product.summary}</p>
          <h2>Specifications</h2>
          <table className="spec-table">
            <tbody>
              {rows(product).map(([label, value]) =>
                value ? (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td className={String(value).startsWith("Unknown") ? "unknown" : undefined}>{value}</td>
                  </tr>
                ) : (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td className="unknown">Unknown</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
          <h2>In the box</h2>
          <ul>
            {product.box.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {product.kitIncludes && (
            <>
              <h2>Included models</h2>
              <ul>
                {product.kitIncludes.map((line) => {
                  const part = getProduct(line.slug);
                  return (
                    <li key={line.slug}>
                      {line.qty} × {part ? <Link href={`/product/${part.slug}`}>{part.model}</Link> : line.slug}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <h2>Compatibility</h2>
          <p>
            Use the <Link href={compatHref}>compatibility check</Link> before you treat this model as a match. The rules are the demo rules published on that page.
          </p>
          <p className="caption">One demo variant is listed. There is no second finish or lens to choose.</p>
        </div>
        <ProductActions product={product} />
      </div>
    </main>
  );
}
