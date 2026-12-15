import { NextResponse } from "next/server"
import { getPaymentMode, isTestCheckoutAllowed } from "@/lib/config"
import { getSiteUrl } from "@/lib/site"

function siteUrl(req: Request) {
  return process.env.NEXT_PUBLIC_SITE_URL ? getSiteUrl() : new URL(req.url).origin
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const email = typeof body?.email === "string" && body.email.includes("@") ? body.email : undefined

    const stripeSecret = process.env.STRIPE_SECRET_KEY
    if (!stripeSecret) {
      if (!isTestCheckoutAllowed()) {
        // A live site without Stripe must not hand out free unlocks by accident.
        console.error("Checkout refused: STRIPE_SECRET_KEY and STRIPE_PRICE_ID are not set. Set them, or ENABLE_TEST_CHECKOUT=true to allow test unlocks.")
        return NextResponse.json({ error: "Payments are not available on this site yet. Please try again later." }, { status: 503 })
      }
      // Test mode: no Stripe keys. The dashboard unlocks locally so the flow can be tried end to end.
      return NextResponse.json({
        mock: true,
        message: "Stripe is not configured (STRIPE_SECRET_KEY missing), so checkout runs in test mode.",
      })
    }

    // The price always comes from the server config, never from the browser,
    // so nobody can check out with a cheaper price from the same Stripe account.
    const priceId = process.env.STRIPE_PRICE_ID
    if (!priceId) {
      console.error("Checkout refused: STRIPE_SECRET_KEY is set but STRIPE_PRICE_ID is missing.")
      return NextResponse.json(
        { error: "STRIPE_SECRET_KEY is set but STRIPE_PRICE_ID is missing. Add the $69 price ID from your Stripe dashboard to .env.local." },
        { status: 500 }
      )
    }

    const Stripe = (await import("stripe")).default
    const stripe = new Stripe(stripeSecret)
    const base = siteUrl(req)
    const session = await stripe.checkout.sessions.create({
      line_items: [{ price: priceId, quantity: 1 }],
      mode: "payment",
      // {CHECKOUT_SESSION_ID} is filled in by Stripe; the dashboard checks it with /api/checkout/verify.
      success_url: `${base}/dashboard?paid=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/pricing?canceled=true`,
      customer_email: email,
      allow_promotion_codes: true,
      metadata: { product: "launchlist_lifetime" },
    })
    return NextResponse.json({ url: session.url, id: session.id })
  } catch (e: any) {
    console.error("Checkout error:", e)
    return NextResponse.json({ error: `Checkout failed: ${e?.message || "unknown error"}` }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    message: "POST to this endpoint to start a checkout.",
    mode: getPaymentMode(),
    configured: {
      STRIPE_SECRET_KEY: !!process.env.STRIPE_SECRET_KEY,
      STRIPE_PRICE_ID: !!process.env.STRIPE_PRICE_ID,
      STRIPE_WEBHOOK_SECRET: !!process.env.STRIPE_WEBHOOK_SECRET,
      NEXT_PUBLIC_STRIPE_PAYMENT_LINK: !!process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK,
    },
  })
}
