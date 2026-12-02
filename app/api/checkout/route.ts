import { NextResponse } from "next/server";
import { quoteCart, validateCustomer } from "@/lib/pricing";
import { rateLimited } from "@/lib/rate-limit";

function paymentMeta() {
  const keysPresent = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  return {
    mode: keysPresent ? "keys-present-stub" : "mock",
    note: keysPresent
      ? "Razorpay keys are set on the server. This milestone still does not create a charge. No money was collected."
      : "Razorpay is not configured. This is a test payment. No money was collected.",
  };
}

export async function POST(request: Request) {
  const ip = (request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "local").split(",")[0]?.trim().slice(0, 80) || "local";
  if (rateLimited(`checkout:${ip}`, 15, 60_000)) {
    return NextResponse.json(
      { error: "Too many checkout attempts from this network. Wait a minute and try again." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  let text = "";
  try {
    text = await request.text();
  } catch {
    return NextResponse.json({ error: "Could not read the request." }, { status: 400 });
  }
  if (text.length > 20_000) return NextResponse.json({ error: "Request is too large." }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Request was not valid JSON." }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Request was empty." }, { status: 400 });

  const record = body as Record<string, unknown>;
  const items = Array.isArray(record.items)
    ? record.items.map((item) => {
        const row = item as { slug?: unknown; qty?: unknown };
        return { slug: typeof row.slug === "string" ? row.slug : "", qty: Number(row.qty) };
      })
    : [];
  const pin = typeof record.pin === "string" ? record.pin.trim() : "";
  const priced = quoteCart(items, pin);
  if (!priced.ok) return NextResponse.json({ errors: priced.errors }, { status: 400 });

  const customer = validateCustomer(record);
  if (customer.errors.length) return NextResponse.json({ errors: customer.errors }, { status: 400 });

  if (record.action === "fail-test") {
    return NextResponse.json({
      status: "payment_failed",
      cartPreserved: true,
      payment: paymentMeta(),
      message: "Payment was not completed. The cart is still on this device. No money was collected.",
    });
  }

  if (record.action === "pay-test") {
    return NextResponse.json({
      status: "paid",
      receipt: {
        ref: `CM-DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        quote: priced.quote,
        customer: customer.customer,
        payment: paymentMeta(),
        message: "Test payment recorded in this browser only. No money was collected. This is not a tax invoice, and the order is not stored on the server.",
      },
    });
  }

  return NextResponse.json({ error: "Unknown checkout action." }, { status: 400 });
}
