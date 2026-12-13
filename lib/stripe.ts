// Payments
//
// Two ways to take the $69 payment, pick one:
// 1. Stripe Checkout (recommended): set STRIPE_SECRET_KEY and STRIPE_PRICE_ID.
//    /api/checkout creates the session and sends the buyer back to /dashboard?paid=true.
// 2. Stripe Payment Link: set NEXT_PUBLIC_STRIPE_PAYMENT_LINK and, in the Stripe dashboard,
//    set the link's "After payment" redirect to https://YOUR_SITE/dashboard?paid=true.
//
// With neither set, the app runs in test mode: the Unlock button unlocks the dashboard locally.

export const STRIPE_PAYMENT_LINK = process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK || ""

export type CheckoutResult =
  | { kind: "redirect"; url: string }
  | { kind: "test-mode" }
  | { kind: "error"; message: string }

export async function startCheckout(fetchImpl: typeof fetch = fetch): Promise<CheckoutResult> {
  if (STRIPE_PAYMENT_LINK) return { kind: "redirect", url: STRIPE_PAYMENT_LINK }
  try {
    const res = await fetchImpl("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return { kind: "error", message: data.error || `Checkout failed (HTTP ${res.status})` }
    if (data.mock) return { kind: "test-mode" }
    if (typeof data.url === "string" && data.url.startsWith("https://")) return { kind: "redirect", url: data.url }
    return { kind: "error", message: "Checkout did not return a payment page" }
  } catch (e: any) {
    return { kind: "error", message: `Could not reach checkout: ${e?.message || e}` }
  }
}

export type VerifyResult = { paid: true } | { paid: false; message: string }

/** Asks the server to confirm a finished checkout (see /api/checkout/verify). */
export async function verifyPayment(sessionId: string, fetchImpl: typeof fetch = fetch): Promise<VerifyResult> {
  try {
    const res = await fetchImpl("/api/checkout/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) })
    const data = await res.json().catch(() => ({}))
    if (data?.paid === true) return { paid: true }
    return { paid: false, message: data?.error || "We could not confirm this payment." }
  } catch (e: any) {
    return { paid: false, message: `Could not reach the server to confirm the payment: ${e?.message || e}` }
  }
}
