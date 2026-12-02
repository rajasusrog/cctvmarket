import Link from "next/link";
import { applications, categories, type Product } from "@/lib/catalog";
import { formatInr, incGst } from "@/lib/pricing";
import { ProductMark } from "@/components/product-mark";
import { Reveal } from "@/components/reveal";

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        {items.map((item, index) => (
          <li key={item.label}>
            {item.href && index < items.length - 1 ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
            {index < items.length - 1 ? " / " : ""}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function ShopListing({
  title,
  description,
  products,
  action,
  current,
  crumbs,
}: {
  title: string;
  description: string;
  products: Product[];
  action: string;
  current: { tech?: string; application?: string; sort?: string; q?: string };
  crumbs: { href?: string; label: string }[];
}) {
  const filterKey = `${current.tech ?? ""}-${current.application ?? ""}-${current.sort ?? ""}-${current.q ?? ""}-${products.length}`;
  return (
    <main id="main" className="wrap section">
      <Breadcrumbs items={crumbs} />
      <h1>{title}</h1>
      <p className="lede">{description}</p>
      <form key={filterKey} className="filters" action={action} method="get">
        {current.q !== undefined && (
          <label>
            Search
            <input name="q" defaultValue={current.q} />
          </label>
        )}
        <label>
          Technology
          <select name="tech" defaultValue={current.tech ?? ""}>
            <option value="">Any</option>
            <option value="ip">IP</option>
            <option value="analog-hd">Analog HD</option>
          </select>
        </label>
        <label>
          Place
          <select name="application" defaultValue={current.application ?? ""}>
            <option value="">Any</option>
            {applications.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Sort
          <select name="sort" defaultValue={current.sort ?? "featured"}>
            <option value="featured">Catalogue order</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="model">Model number</option>
          </select>
        </label>
        <button className="btn" type="submit">
          Apply
        </button>
      </form>
      <p className="caption">Filters stay in the address bar so this view can be shared. They are not separate catalogue pages.</p>
      <Reveal id={filterKey}>
        {products.length === 0 ? (
          <div className="panel">
            <p>Nothing in the sample catalogue matches.</p>
            <p>
              <Link href="/shop">Clear filters</Link> or <Link href="/finder">use the setup finder</Link>.
            </p>
          </div>
        ) : (
          <ul className="grid-cards">
            {products.map((product) => (
              <li key={product.slug} className="card">
                <Link href={`/product/${product.slug}`}>
                  <ProductMark category={product.category} model={product.model} />
                  <p className="model">{product.model}</p>
                  <h3>{product.name}</h3>
                  <p className="price">{formatInr(incGst(product.priceInr, product.gstRate))}</p>
                  <p className="caption">Including demo GST. {product.demoQty > 0 ? `Demo quantity on file: ${product.demoQty}.` : "Not available in the demo catalogue."}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Reveal>
      <nav aria-label="Categories" className="chip-row" style={{ marginTop: 18 }}>
        {categories.map((category) => (
          <Link key={category.id} className="chip" href={`/shop/${category.id}`}>
            {category.label}
          </Link>
        ))}
      </nav>
    </main>
  );
}
