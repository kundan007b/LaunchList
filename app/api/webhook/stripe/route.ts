import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const body = await req.text()
    const sig = req.headers.get('stripe-signature')
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

    if (webhookSecret && sig && process.env.STRIPE_SECRET_KEY) {
      const Stripe = (await import('stripe')).default
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2024-06-20' as any })
      try {
        const event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
        // Handle event
        if (event.type === 'checkout.session.completed') {
          const session = event.data.object as any
          console.log('Payment succeeded:', session.id, session.customer_email)
          // TODO: Mark user as paid in Supabase
          // await supabase.from('profiles').update({ is_paid: true }).eq('email', session.customer_email)
          // TODO: Send welcome email via Resend
        }
        return NextResponse.json({ received: true, type: event.type })
      } catch (err: any) {
        return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
      }
    }

    // Mock mode - no signature verification
    const parsed = JSON.parse(body || '{}')
    console.log('Mock webhook received:', parsed)
    return NextResponse.json({ mock: true, received: true, note: "Set STRIPE_WEBHOOK_SECRET to enable real verification" })

  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
