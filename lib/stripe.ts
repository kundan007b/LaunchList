// Stripe Payment Link for $69 one-time lifetime access
// Create in Stripe Dashboard: Product -> LaunchList Lifetime -> $69 one-time -> Create Payment Link
// Then replace this URL

export const STRIPE_PAYMENT_LINK = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK || "https://buy.stripe.com/test_51YourLinkHere"
export const STRIPE_PRICE_ID = process.env.STRIPE_PRICE_ID || "price_123"

// For full Stripe Checkout integration (optional upgrade):
// import Stripe from 'stripe'
// export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' })

// Webhook to handle successful payment:
// - Mark user as paid in Supabase
// - Send welcome email
// - Unlock tracking features
// For MVP, we just redirect to payment link and trust user, then use localStorage flag "launchlist_paid"
