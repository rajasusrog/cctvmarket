import Link from "next/link";
import { categories, products } from "@/lib/catalog";
import { formatInr, incGst } from "@/lib/pricing";
import { HeroStage } from "@/components/hero-stage";
import { ProductMark } from "@/components/product-mark";

export default function HomePage() {
  const kits = products.filter((product) => product.category === "kits");
  return (
    <main id="main">
      <section className="wrap hero">
        <div className="hero-grid">
          <div>
            <h1>See what matters. Choose the right CCTV system.</h1>
            <p className="lede">
              Find cameras, recorders and complete kits for your home, shop or building. Check compatibility and estimate how much footage you can keep before you buy.
            </p>
            <div className="actions">
              <Link className="btn primary" href="/finder">
                Find my setup
              </Link>
              <Link className="btn" href="/shop/cameras">
                Shop cameras
              </Link>
            </div>
            <form className="hero-search" action="/search" method="get" role="search">
              <label htmlFor="home-search">Search model numbers, recorder types, or a phrase such as outdoor PoE camera</label>
              <div className="search-row">
                <input id="home-search" name="q" placeholder="outdoor PoE camera" autoComplete="off" />
                <button className="btn" type="submit">
                  Search
                </button>
              </div>
            </form>
          </div>
          <HeroStage />
        </div>
      </section>

      <section className="wrap section">
        <h2>Three questions before you pay</h2>
        <div className="card-grid">
          <article className="card">
            <h3>What do I need to see?</h3>
            <p>Tell the finder the property, the view, the camera count, the cable you already have, and the budget band you chose.</p>
            <Link href="/finder">Find my setup</Link>
          </article>
          <article className="card">
            <h3>Which equipment works together?</h3>
            <p>The compatibility check uses the sample-card rules on this site. A conflict is shown before you add a mismatched recorder.</p>
            <Link href="/compatibility">Check compatibility</Link>
          </article>
          <article className="card">
            <h3>What will the setup cost?</h3>
            <p>Build the list, see the running total and a recording estimate, then change the assumptions.</p>
            <Link href="/kit">Build a kit</Link>
          </article>
        </div>
      </section>

      <section className="wrap section">
        <h2>A short route for each buyer</h2>
        <div className="card-grid">
          <article className="card">
            <h3>First cameras at home</h3>
            <p>Start with two cameras and edit the list.</p>
            <Link href="/finder?property=home">Home finder</Link>
          </article>
          <article className="card">
            <h3>A shop entrance</h3>
            <p>Open the four-camera sample kit and check the total.</p>
            <Link href="/shop?application=shop">Shop the sample list</Link>
          </article>
          <article className="card">
            <h3>An apartment association</h3>
            <p>Draft a bill. This demo does not confirm a survey or a service area.</p>
            <Link href="/enquiry">Start an enquiry</Link>
          </article>
          <article className="card">
            <h3>I know the model</h3>
            <p>Search the sample model number directly.</p>
            <Link href="/search?q=CM-NVR-4P">Search CM-NVR-4P</Link>
          </article>
        </div>
      </section>

      <section className="wrap section">
        <h2>Categories</h2>
        <div className="card-grid">
          {categories.map((category) => (
            <article key={category.id} className="card">
              <h3>{category.label}</h3>
              <p>{category.blurb}</p>
              <Link href={`/shop/${category.id}`}>Browse</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <h2>Sample kits</h2>
        <ul className="grid-cards">
          {kits.map((product) => (
            <li key={product.slug} className="card">
              <Link href={`/product/${product.slug}`}>
                <ProductMark category={product.category} model={product.model} />
                <p className="model">{product.model}</p>
                <h3>{product.name}</h3>
                <p className="price">{formatInr(incGst(product.priceInr, product.gstRate))}</p>
                <p className="caption">{product.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
