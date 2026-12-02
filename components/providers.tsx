"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { getProduct } from "@/lib/catalog";
import { formatInr, incGst } from "@/lib/pricing";

type Line = { slug: string; qty: number };

type Store = {
  cart: Line[];
  compare: string[];
  toast: string | null;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  add: (slug: string, qty?: number) => void;
  addMany: (lines: Line[]) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  toggleCompare: (slug: string) => void;
  count: number;
};

const CartContext = createContext<Store | null>(null);

export function useStore() {
  const value = useContext(CartContext);
  if (!value) throw new Error("Store missing");
  return value;
}

export function Providers({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Line[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const reduce = useReducedMotion();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("cctvmarket-cart");
      const savedCompare = localStorage.getItem("cctvmarket-compare");
      if (savedCart) setCart(JSON.parse(savedCart) as Line[]);
      if (savedCompare) setCompare(JSON.parse(savedCompare) as string[]);
    } catch {
      /* ignore unreadable local data */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("cctvmarket-cart", JSON.stringify(cart));
  }, [cart, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("cctvmarket-compare", JSON.stringify(compare));
  }, [compare, ready]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!cartOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCartOpen(false);
      if (event.key !== "Tab" || !panelRef.current) return;
      const nodes = panelRef.current.querySelectorAll<HTMLElement>("a, button, input, select, textarea");
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [cartOpen]);

  const api = useMemo<Store>(() => {
    const flash = (message: string) => setToast(message);
    return {
      cart,
      compare,
      toast,
      cartOpen,
      setCartOpen,
      count: cart.reduce((sum, line) => sum + line.qty, 0),
      add(slug, qty = 1) {
        const product = getProduct(slug);
        if (!product || product.demoQty < 1) {
          flash(`${product?.model ?? "That item"} is not available in the demo catalogue.`);
          return;
        }
        setCart((current) => {
          const existing = current.find((line) => line.slug === slug)?.qty ?? 0;
          const next = Math.min(product.demoQty, 20, existing + qty);
          const rest = current.filter((line) => line.slug !== slug);
          return [...rest, { slug, qty: next }];
        });
        flash(`Added ${product.model}. Demo item only.`);
        setCartOpen(true);
      },
      addMany(lines) {
        const skipped: string[] = [];
        setCart((current) => {
          const next = new Map(current.map((line) => [line.slug, line.qty]));
          for (const line of lines) {
            const product = getProduct(line.slug);
            if (!product || product.demoQty < 1) {
              skipped.push(line.slug);
              continue;
            }
            const qty = Math.min(product.demoQty, 20, (next.get(line.slug) ?? 0) + line.qty);
            next.set(line.slug, qty);
          }
          return [...next.entries()].map(([slug, qty]) => ({ slug, qty }));
        });
        flash(skipped.length ? "Some items were not available in the demo catalogue." : "Kit added to the cart. Demo items only.");
        setCartOpen(true);
      },
      setQty(slug, qty) {
        const product = getProduct(slug);
        if (!product) return;
        if (qty < 1) {
          setCart((current) => current.filter((line) => line.slug !== slug));
          return;
        }
        setCart((current) => current.map((line) => (line.slug === slug ? { ...line, qty: Math.min(product.demoQty, 20, qty) } : line)));
      },
      remove(slug) {
        setCart((current) => current.filter((line) => line.slug !== slug));
      },
      clear() {
        setCart([]);
        localStorage.setItem("cctvmarket-cart", "[]");
      },
      toggleCompare(slug) {
        setCompare((current) => {
          if (current.includes(slug)) return current.filter((item) => item !== slug);
          if (current.length >= 3) {
            flash("Compare holds three products. Remove one first.");
            return current;
          }
          flash("Added to compare.");
          return [...current, slug];
        });
      },
    };
  }, [cart, cartOpen, compare, toast]);

  return (
    <CartContext.Provider value={api}>
      {children}
      <AnimatePresence>
        {cartOpen && (
          <>
            <motion.button
              type="button"
              className="backdrop"
              aria-label="Close cart"
              onClick={() => setCartOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.16 }}
            />
            <motion.aside
              ref={panelRef}
              className="drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="cart-title"
              initial={reduce ? false : { x: 28, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={reduce ? undefined : { x: 28, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              <div className="inline-row" style={{ justifyContent: "space-between", marginBottom: 12 }}>
                <h2 id="cart-title">Cart</h2>
                <button ref={closeRef} type="button" className="btn small" onClick={() => setCartOpen(false)}>
                  Close
                </button>
              </div>
              {cart.length === 0 && <p>The cart is empty. Prices are sample prices.</p>}
              <ul className="issues">
                {cart.map((line) => {
                  const product = getProduct(line.slug);
                  if (!product) return null;
                  return (
                    <li key={line.slug}>
                      <span className="model">{product.model}</span> {product.name}
                      <div className="qty">
                        <button type="button" aria-label={`Reduce ${product.model}`} onClick={() => api.setQty(line.slug, line.qty - 1)}>
                          −
                        </button>
                        <span>{line.qty}</span>
                        <button type="button" aria-label={`Increase ${product.model}`} onClick={() => api.setQty(line.slug, line.qty + 1)}>
                          +
                        </button>
                        <span>{formatInr(incGst(product.priceInr, product.gstRate) * line.qty)}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
              {cart.length > 0 && (
                <a className="btn primary" href="/checkout" onClick={() => setCartOpen(false)}>
                  Checkout
                </a>
              )}
              <p className="caption">Demo GST is included in the line figures. Shipping is calculated from the PIN code at checkout.</p>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {compare.length > 0 && (
          <motion.div
            className="tray"
            initial={reduce ? false : { y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? undefined : { y: 12, opacity: 0 }}
          >
            <span>Comparing {compare.length} of 3</span>
            <a href={`/compare?ids=${compare.join(",")}`}>Open compare</a>
          </motion.div>
        )}
      </AnimatePresence>
      <div role="status" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.p className="toast" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {toast}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </CartContext.Provider>
  );
}
