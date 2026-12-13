// Plain JavaScript so that both the app (via lib/config.ts) and next.config.mjs can use it.
// Explains configuration problems in plain words. Never prints a key's value.

/** @typedef {Record<string, string | undefined>} Env */

/** @param {Env} env @returns {"checkout" | "payment-link" | "test"} */
export function getPaymentMode(env = process.env) {
  if (env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK) return "payment-link"
  if (env.STRIPE_SECRET_KEY) return "checkout"
  return "test"
}

/** Test unlocks (no payment) are allowed in development, and in production only when asked for.
 * @param {Env} env */
export function isTestCheckoutAllowed(env = process.env) {
  return env.NODE_ENV !== "production" || env.ENABLE_TEST_CHECKOUT === "true"
}

/** @param {Env} env @returns {string[]} */
export function getConfigWarnings(env = process.env) {
  /** @type {string[]} */
  const w = []
  const isProd = env.NODE_ENV === "production"
  const mode = getPaymentMode(env)

  if (isProd && !env.NEXT_PUBLIC_SITE_URL) {
    w.push("NEXT_PUBLIC_SITE_URL is not set: canonical links, sitemap and social cards use a fallback address.")
  }
  if (mode === "checkout" && !env.STRIPE_PRICE_ID) {
    w.push("STRIPE_SECRET_KEY is set but STRIPE_PRICE_ID is missing: checkout will fail.")
  }
  if (env.STRIPE_SECRET_KEY && !/^(sk|rk)_(test|live)_/.test(env.STRIPE_SECRET_KEY)) {
    w.push("STRIPE_SECRET_KEY does not look like a Stripe secret key (sk_live_... or sk_test_...).")
  }
  if (env.STRIPE_PRICE_ID && !env.STRIPE_PRICE_ID.startsWith("price_")) {
    w.push("STRIPE_PRICE_ID should start with price_ (it is the price ID, not the product ID).")
  }
  if (env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK && !env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK.startsWith("https://")) {
    w.push("NEXT_PUBLIC_STRIPE_PAYMENT_LINK must be an https:// address.")
  }
  if (mode === "payment-link" && !env.STRIPE_SECRET_KEY) {
    w.push("Payment Link without STRIPE_SECRET_KEY: payments cannot be verified, so /dashboard?paid=true unlocks without a check.")
  }
  if (env.STRIPE_SECRET_KEY && !env.STRIPE_WEBHOOK_SECRET) {
    w.push("STRIPE_WEBHOOK_SECRET is not set: the Stripe webhook accepts events without checking them.")
  }
  if (isProd && env.STRIPE_SECRET_KEY && env.STRIPE_SECRET_KEY.startsWith("sk_test_")) {
    w.push("Stripe is in test mode (sk_test_ key): no real money is charged.")
  }
  if (isProd && mode === "test") {
    w.push(isTestCheckoutAllowed(env)
      ? "Payments are not set up and ENABLE_TEST_CHECKOUT=true: anyone can unlock without paying."
      : "Payments are not set up: the Unlock button shows an error until Stripe is configured.")
  }
  if (isProd && !env.NEXT_PUBLIC_CONTACT_EMAIL) {
    w.push("NEXT_PUBLIC_CONTACT_EMAIL is not set: buyers have no address for support or refund requests.")
  }
  return w
}
