// Server configuration checks. The logic lives in env-checks.mjs so next.config.mjs can share it.
export { getPaymentMode, isTestCheckoutAllowed, getConfigWarnings } from "./env-checks.mjs"
export type PaymentMode = "checkout" | "payment-link" | "test"
