// Site-wide settings that come from the environment.

/**
 * The public address of the site, without a trailing slash. Used for canonical links,
 * the sitemap, robots.txt, social cards and Stripe redirects.
 * Order: NEXT_PUBLIC_SITE_URL, then Vercel's production domain, then localhost.
 */
export function getSiteUrl(env: Record<string, string | undefined> = process.env): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim()
  if (explicit) return explicit.replace(/\/+$/, "")
  const vercel = env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || env.VERCEL_URL?.trim()
  if (vercel) return `https://${vercel.replace(/\/+$/, "")}`
  return "http://localhost:3000"
}

/** Support / refund contact shown in the footer and on the pricing page, if set. */
export function getContactEmail(env: Record<string, string | undefined> = process.env): string {
  const email = env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || ""
  return /^\S+@\S+\.\S+$/.test(email) ? email : ""
}
