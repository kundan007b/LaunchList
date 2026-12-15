import { NextResponse } from "next/server"
import { getPaymentMode, isTestCheckoutAllowed } from "@/lib/config"

// Confirms a finished Stripe Checkout before the dashboard unlocks, so that typing
// /dashboard?paid=true by hand does not unlock anything when Stripe is set up.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}))
  const sessionId = typeof body?.sessionId === "string" ? body.sessionId.trim() : ""
  const stripeSecret = process.env.STRIPE_SECRET_KEY

  if (!stripeSecret) {
    if (getPaymentMode() === "payment-link") {
      // Without a secret key the server cannot ask Stripe, so the redirect is trusted.
      return NextResponse.json({ paid: true, verified: false })
    }
    if (isTestCheckoutAllowed()) return NextResponse.json({ paid: true, mock: true })
    return NextResponse.json({ paid: false, error: "Payments are not set up on this site." }, { status: 503 })
  }

  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) {
    return NextResponse.json({ paid: false, error: "Missing or invalid checkout session." }, { status: 400 })
  }

  try {
    const Stripe = (await import("stripe")).default
    const stripe = new Stripe(stripeSecret)
    const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["line_items"] })
    const priceId = process.env.STRIPE_PRICE_ID
    const boughtOurPrice = !priceId || !!session.line_items?.data.some(item => item.price?.id === priceId)
    const settled = session.status === "complete" && (session.payment_status === "paid" || session.payment_status === "no_payment_required")
    const paid = settled && boughtOurPrice
    return NextResponse.json({ paid, verified: true }, { status: paid ? 200 : 402 })
  } catch (e: any) {
    console.error("Payment check failed:", e?.message || e)
    return NextResponse.json({ paid: false, error: "Could not confirm the payment with Stripe." }, { status: 502 })
  }
}
