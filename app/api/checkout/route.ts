import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const { email, priceId } = body

    // If Stripe secret key present, create real checkout session
    const stripeSecret = process.env.STRIPE_SECRET_KEY
    if (stripeSecret) {
      // Dynamic import to avoid bundling if not needed
      const Stripe = (await import('stripe')).default
      const stripe = new Stripe(stripeSecret, { apiVersion: '2024-06-20' as any })
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price: priceId || process.env.STRIPE_PRICE_ID || 'price_123',
          quantity: 1,
        }],
        mode: 'payment',
        success_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/dashboard?paid=true`,
        cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/pricing?canceled=true`,
        customer_email: email,
        metadata: { product: 'launchlist_lifetime' }
      })
      return NextResponse.json({ url: session.url, id: session.id })
    }

    // Mock mode - no Stripe keys, simulate success
    // In production frontend, set localStorage.launchlist_paid = true
    return NextResponse.json({ 
      mock: true,
      message: "Stripe keys not configured - mock checkout",
      url: "/dashboard?paid=true&mock=true",
      instructions: "Frontend should set localStorage.launchlist_paid = true to simulate paid"
    })

  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function GET() {
  return NextResponse.json({
    message: "POST to this endpoint to create checkout session",
    env: {
      hasStripeSecret: !!process.env.STRIPE_SECRET_KEY,
      hasPriceId: !!process.env.STRIPE_PRICE_ID,
      paymentLink: process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK || "https://buy.stripe.com/test_123 (placeholder)"
    }
  })
}
