import Link from "next/link";
import { categories, products } from "@/lib/catalog";
import { formatInr, incGst } from "@/lib/pricing";
import { HeroStage } from "@/components/hero-stage";
import { ProductMark } from "@/components/product-mark";

const routes = [
  { index: "01", title: "A first system at home", text: "Two cameras, one recorder, a drive you can change.", href: "/finder?property=home", label: "Start at home" },
  { index: "02", title: "A shop entrance", text: "Four outdoor cameras and the total before you commit.", href: "/kit?scene=shop-entrance", label: "Open the shop list" },
  { index: "03", title: "An association", text: "Draft the bill. No survey and no service area is promised.", href: "/enquiry", label: "Draft an enquiry" },
  { index: "04", title: "You know the model", text: "Search the sample number and stop scrolling.", href: "/search?q=CM-NVR-4P", label: "Search CM-NVR-4P" },
];

export default function HomePage() {
  const kits = products.filter((product) => product.category === "kits");
  return (
    <main id="main">
      <section className="cinema">
        <div className="wrap cinema-grid">
          <div className="cinema-copy">
            <p className="eyebrow">Through the lens</p>
            <h1>
              See what matters.
              <span> Choose the right CCTV system.</span>
            </h1>
            <p className="lede">
              Find cameras, recorders and complete kits for your home, shop or building. Check compatibility and estimate how much footage you can keep before you buy.
            </p>
            <div className="actions">
              <Link className="btn primary" href="/finder">
                Find my setup
              </Link>
              <Link className="btn ghost" href="/shop/cameras">
                Shop cameras
              </Link>
            </div>
            <form className="hero-search" action="/search" method="get" role="search">
              <label htmlFor="home-search">Model number, recorder type, or a phrase</label>
              <div className="search-row">
                <input id="home-search" name="q" placeholder="outdoor PoE camera" autoComplete="off" />
                <button className="btn primary" type="submit">
                  Search
                </button>
              </div>
            </form>
          </div>
          <HeroStage />
        </div>
      </section>

      <section className="wrap section questions">
        <p className="eyebrow dark">Before you pay</p>
        <ol className="q-list">
          <li>
            <h2>What do I need to see?</h2>
            <p>Property, view, camera count, the cable already in the wall, and the budget band you chose.</p>
            <Link href="/finder">Find my setup</Link>
          </li>
          <li>
            <h2>Which equipment works together?</h2>
            <p>A conflict names the two models. A match is only a match under the demo rules.</p>
            <Link href="/compatibility">Check a pair</Link>
          </li>
          <li>
            <h2>What will it cost to keep?</h2>
            <p>The kit total and the recording days sit on the same screen. Change the bitrate if you disagree with it.</p>
            <Link href="/kit">Build the list</Link>
          </li>
        </ol>
      </section>

      <section className="routes-band">
        <div className="wrap">
          <p className="eyebrow">Who is buying</p>
          <div className="routes">
            {routes.map((route) => (
              <Link key={route.index} href={route.href} className="route">
                <span className="index">{route.index}</span>
                <h2>{route.title}</h2>
                <p>{route.text}</p>
                <span className="go">{route.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <p className="eyebrow dark">Catalogue</p>
          <h2>Eight ways in. One sample list.</h2>
        </div>
        <ul className="index-list">
          {categories.map((category, index) => (
            <li key={category.id}>
              <Link href={`/shop/${category.id}`}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{category.label}</strong>
                <em>{category.blurb}</em>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section kits">
        <div className="section-head">
          <p className="eyebrow dark">Sample kits</p>
          <h2>The price is the sum of the parts. Not a discount.</h2>
        </div>
        <ul className="kit-stage">
          {kits.map((product) => (
            <li key={product.slug}>
              <Link href={`/product/${product.slug}`}>
                <ProductMark category={product.category} model={product.model} />
                <div>
                  <p className="model">{product.model}</p>
                  <h3>{product.name}</h3>
                  <p className="price">{formatInr(incGst(product.priceInr, product.gstRate))}</p>
                  <p className="caption">{product.summary}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
