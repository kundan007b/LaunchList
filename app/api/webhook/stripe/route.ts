import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const body = await req.text()
  const sig = req.headers.get("stripe-signature")
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  const stripeSecret = process.env.STRIPE_SECRET_KEY

  if (webhookSecret) {
    // Real mode: every request must carry a valid Stripe signature.
    if (!stripeSecret) {
      return NextResponse.json({ error: "STRIPE_WEBHOOK_SECRET is set but STRIPE_SECRET_KEY is missing." }, { status: 500 })
    }
    if (!sig) {
      return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 })
    }
    const Stripe = (await import("stripe")).default
    const stripe = new Stripe(stripeSecret)
    let event
    try {
      event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
    } catch (err: any) {
      return NextResponse.json({ error: `Webhook signature check failed: ${err.message}` }, { status: 400 })
    }
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as any
      console.log("Payment succeeded:", session.id)
      // TODO: Mark user as paid in Supabase
      // await supabase.from('profiles').update({ is_paid: true }).eq('email', session.customer_email)
      // TODO: Send welcome email via Resend
    }
    return NextResponse.json({ received: true, type: event.type })
  }

  // Test mode: no STRIPE_WEBHOOK_SECRET, nothing is verified and nothing is changed.
  let parsed: unknown
  try {
    parsed = JSON.parse(body || "{}")
  } catch {
    return NextResponse.json({ error: "Body is not valid JSON" }, { status: 400 })
  }
  console.log("Test-mode webhook received:", (parsed as any)?.type ?? "(no type)")
  return NextResponse.json({ mock: true, received: true, note: "Set STRIPE_WEBHOOK_SECRET to verify real Stripe events" })
}
