import { getProduct } from "@/lib/catalog";
import { SHIPPING_NOTE } from "@/lib/copy";

export function formatInr(rupees: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(rupees));
}

export function gstAmount(exGst: number, rate: number) {
  return Math.round(exGst * rate);
}

export function incGst(exGst: number, rate: number) {
  return exGst + gstAmount(exGst, rate);
}

export type QuoteItem = {
  slug: string;
  model: string;
  name: string;
  qty: number;
  unitExGst: number;
  exGst: number;
  gst: number;
  incGst: number;
};

export type Quote = {
  items: QuoteItem[];
  goodsExGst: number;
  gst: number;
  goodsIncGst: number;
  shippingInr: number;
  payableInr: number;
  pin: string;
};

export function validPin(pin: string) {
  return /^[1-9][0-9]{5}$/.test(pin);
}

export function shippingCharge(goodsIncGst: number) {
  return goodsIncGst >= 25000 ? 0 : 149;
}

export function quoteCart(lines: { slug: string; qty: number }[], pin: string): { ok: true; quote: Quote } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  if (!Array.isArray(lines) || lines.length === 0) errors.push("The cart is empty.");
  if (!validPin(pin)) errors.push("Enter a 6-digit Indian PIN code.");

  const merged = new Map<string, number>();
  for (const line of lines ?? []) {
    const qty = Number(line?.qty);
    const slug = typeof line?.slug === "string" ? line.slug : "";
    if (!slug) {
      errors.push("A cart line is missing a product.");
      continue;
    }
    if (!Number.isInteger(qty) || qty < 1) {
      errors.push("Each quantity must be a whole number of at least 1.");
      continue;
    }
    merged.set(slug, (merged.get(slug) ?? 0) + qty);
  }

  if (merged.size > 20) errors.push("The demo checkout allows 20 lines.");

  const items: QuoteItem[] = [];
  for (const [slug, qty] of merged) {
    const product = getProduct(slug);
    if (!product) {
      errors.push(`Unknown product ${slug}.`);
      continue;
    }
    if (product.demoQty < 1) {
      errors.push(`${product.model} is not available in the demo catalogue.`);
      continue;
    }
    if (qty > 20 || qty > product.demoQty) {
      errors.push(`${product.model} has a demo quantity on file of ${product.demoQty}. Quantity per line is also capped at 20.`);
      continue;
    }
    const exGst = product.priceInr * qty;
    const gst = gstAmount(exGst, product.gstRate);
    items.push({
      slug,
      model: product.model,
      name: product.name,
      qty,
      unitExGst: product.priceInr,
      exGst,
      gst,
      incGst: exGst + gst,
    });
  }

  if (errors.length || !items.length) {
    return { ok: false, errors: errors.length ? [...new Set(errors)] : ["The cart is empty."] };
  }

  const goodsExGst = items.reduce((sum, item) => sum + item.exGst, 0);
  const gst = items.reduce((sum, item) => sum + item.gst, 0);
  const goodsIncGst = goodsExGst + gst;
  const shippingInr = shippingCharge(goodsIncGst);
  return {
    ok: true,
    quote: { items, goodsExGst, gst, goodsIncGst, shippingInr, payableInr: goodsIncGst + shippingInr, pin },
  };
}

export function shippingPreview(pin: string, goodsIncGst: number) {
  if (!validPin(pin)) {
    return { ok: false as const, message: "Enter a 6-digit Indian PIN code. Serviceability is not checked against a courier list in this demo." };
  }
  const charge = shippingCharge(goodsIncGst);
  return { ok: true as const, charge, note: SHIPPING_NOTE };
}

export function cleanText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max);
}

export function validateCustomer(input: Record<string, unknown>) {
  const name = cleanText(input.name, 80);
  const email = cleanText(input.email, 120);
  const phone = cleanText(input.phone, 24);
  const address = cleanText(input.address, 240);
  const city = cleanText(input.city, 60);
  const errors: string[] = [];
  if (name.length < 2) errors.push("Enter the name for the order.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Enter an email address.");
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) errors.push("Enter a phone number with 8 to 15 digits.");
  if (address.length < 5) errors.push("Enter an address.");
  if (city.length < 2) errors.push("Enter a city.");
  return { errors, customer: { name, email, phone, address, city } };
}
