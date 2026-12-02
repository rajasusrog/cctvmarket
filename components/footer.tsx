import Link from "next/link";

export function SiteFooter() {
  const supabaseReady = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <strong>cctvmarket</strong>
          <p className="muted">
            Demonstration storefront. Legal name, GSTIN, address, and grievance officer have not been supplied. No reviews, certifications, or
            manufacturer authorisations are shown.
          </p>
          <p className="muted">
            {supabaseReady
              ? "Supabase URL and anon key were present when this page was built. This milestone still serves the demo catalogue in the repository."
              : "No Supabase credentials are configured. The catalogue is the demo data shipped with the site."}
          </p>
        </div>
        <div>
          <strong>Shop</strong>
          <Link href="/shop/cameras">Cameras</Link>
          <Link href="/shop/recorders">Recorders</Link>
          <Link href="/shop/kits">Kits</Link>
          <Link href="/search">Search</Link>
        </div>
        <div>
          <strong>Decide</strong>
          <Link href="/finder">Setup finder</Link>
          <Link href="/compatibility">Compatibility</Link>
          <Link href="/calculator">Recording days</Link>
          <Link href="/kit">Kit builder</Link>
          <Link href="/compare">Compare</Link>
          <Link href="/enquiry">Installation enquiry</Link>
        </div>
      </div>
    </footer>
  );
}
