"use client";

import Link from "next/link";
import { useStore } from "@/components/providers";

const links = [
  ["/shop", "Shop"],
  ["/finder", "Finder"],
  ["/kit", "Kit"],
  ["/compare", "Compare"],
  ["/calculator", "Recording days"],
  ["/compatibility", "Compatibility"],
];

export function SiteHeader() {
  const { count, setCartOpen } = useStore();
  return (
    <header className="header">
      <div className="wrap header-inner">
        <Link href="/" className="logo">
          <span className="logo-mark" aria-hidden="true" />
          cctvmarket
        </Link>
        <nav className="nav-inline" aria-label="Primary">
          {links.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <details className="menu">
            <summary className="menu-sum">Menu</summary>
            <nav aria-label="Menu">
              {links.map(([href, label]) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
              <Link href="/enquiry">Installation enquiry</Link>
            </nav>
          </details>
          <p className="demo-pill">Demo catalogue</p>
          <button type="button" className="icon-btn" aria-label={count ? `Cart, ${count} items` : "Cart, empty"} onClick={() => setCartOpen(true)}>
            Cart{count ? ` (${count})` : ""}
          </button>
        </div>
        <form className="header-search" action="/search" method="get" role="search">
          <label className="sr" htmlFor="site-search">
            Search model numbers, recorder types, or phrases
          </label>
          <input id="site-search" name="q" placeholder="outdoor PoE camera" autoComplete="off" />
        </form>
      </div>
      <nav className="thumb" aria-label="Quick">
        <Link href="/shop">Shop</Link>
        <Link href="/finder">Find setup</Link>
        <button type="button" onClick={() => setCartOpen(true)}>
          Cart{count ? ` (${count})` : ""}
        </button>
      </nav>
    </header>
  );
}
