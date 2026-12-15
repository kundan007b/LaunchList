# Launch steps (what you do yourself)

The code is ready. These are the steps only you can do, because they need your accounts,
your domain and your money. Do them in this order. Each step says how to check it worked.

Time needed: about 1 to 2 hours, most of it waiting for DNS.

---

## 1. Decide your contact address and policies

- Pick the email address buyers write to for help and refunds (for example `support@yourdomain.com`).
  You will set it as `NEXT_PUBLIC_CONTACT_EMAIL` in step 4. It appears in the footer, on
  `/pricing` (money-back guarantee) and on `/affiliates`.
- The site promises a **7-day money-back guarantee**. Only keep that promise on the site if you
  will honour it. To change or remove it, edit `app/pricing/page.tsx`, `app/page.tsx` and
  `components/paywall-dialog.tsx`.
- Stripe asks for a public **refund policy, terms and privacy policy** before it pays out. The
  site does not have these pages yet. Write them (or use a generator you trust), add them as
  pages, and link them from `components/footer.tsx`.

## 2. Stripe: product, price and keys

Do everything first in **Test mode** (the toggle at the top of the Stripe dashboard).

1. **Product and price.** Product catalog → Add product. Name: `LaunchList Lifetime`.
   Pricing: **One-off**, **69.00 USD**. Save, open the price and copy its ID (`price_...`).
   This is `STRIPE_PRICE_ID`. (Copy the *price* ID, not the product ID `prod_...`.)
2. **Secret key.** Developers → API keys → Secret key (`sk_test_...`). This is `STRIPE_SECRET_KEY`.
   Never put it in a `NEXT_PUBLIC_` variable.
3. **Webhook.** Developers → Webhooks → Add endpoint.
   - URL: `https://YOUR_DOMAIN/api/webhook/stripe`
   - Event: `checkout.session.completed`
   - After saving, reveal the **Signing secret** (`whsec_...`). This is `STRIPE_WEBHOOK_SECRET`.
   - Today the webhook only verifies and logs the event. Unlocking happens on the buyer's
     return to `/dashboard`, which the server checks with Stripe.
4. **Promotion codes (optional).** Checkout accepts promotion codes. To offer one (for example
   for a Product Hunt launch), create a coupon and a promotion code under Product catalog → Coupons.
5. **Public business details.** Settings → Business → Public details: add your support email and
   website, so they show on Stripe receipts.

Using a **Payment Link** instead of Checkout? Set its "After payment" option to
"Don't show confirmation page" and redirect to
`https://YOUR_DOMAIN/dashboard?paid=true&session_id={CHECKOUT_SESSION_ID}`,
set `NEXT_PUBLIC_STRIPE_PAYMENT_LINK` to the link, and still set `STRIPE_SECRET_KEY` so payments
can be checked. Checkout (above) is simpler; you only need one of the two.

## 3. Supabase (optional, can wait until after launch)

Without Supabase the app works fully: profile and progress live in the visitor's browser, and
the Login link is hidden. Accounts do **not** sync profiles or progress yet, so you can skip this.

If you want accounts anyway:
1. Create a project at supabase.com.
2. SQL Editor → paste and run `supabase/migrations/001_init.sql`.
3. Authentication → Providers → Email: enabled.
4. Authentication → URL Configuration: Site URL `https://YOUR_DOMAIN`, and add
   `https://YOUR_DOMAIN/dashboard` to Redirect URLs (magic links come back there).
5. Project Settings → API: copy the Project URL and the `anon` public key for step 4.

## 4. Vercel: deploy and set environment variables

1. vercel.com → Add New → Project → import the repository. Framework: Next.js (detected).
   Node.js version: 20 (Project Settings → General).
2. Project Settings → Environment Variables. Add for **Production**:

   | Variable | Value |
   |---|---|
   | `NEXT_PUBLIC_SITE_URL` | `https://YOUR_DOMAIN` (no trailing slash) |
   | `NEXT_PUBLIC_CONTACT_EMAIL` | your support address from step 1 |
   | `STRIPE_SECRET_KEY` | `sk_test_...` for now, `sk_live_...` at go-live |
   | `STRIPE_PRICE_ID` | `price_...` (test price now, live price at go-live) |
   | `STRIPE_WEBHOOK_SECRET` | `whsec_...` (test endpoint now, live endpoint at go-live) |
   | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | only if you did step 3 |
   | `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | from step 7 |

   For **Preview** deployments use Stripe test keys only. Do **not** set `ENABLE_TEST_CHECKOUT`
   on Production: it lets anyone unlock without paying (it exists for demo deploys only).
3. Redeploy after every change to a `NEXT_PUBLIC_` variable: they are built into the pages.
4. **Check:** open `https://YOUR_DEPLOYMENT/api/health`. `warnings` should be empty, apart from the
   "test mode" note while you use `sk_test_` keys. The build log on Vercel prints the same
   warnings, prefixed `[launchlist] config warning`.

## 5. Custom domain

1. Vercel → Project → Settings → Domains → add `yourdomain.com` (and `www.yourdomain.com`,
   redirecting to the main one). Add the DNS records Vercel shows at your domain registrar.
2. Make sure `NEXT_PUBLIC_SITE_URL` is exactly the main domain, then redeploy.
3. Update the webhook URL in Stripe (step 2.3) if you created it with a temporary address.
4. **Check:** `https://yourdomain.com/robots.txt` and `/sitemap.xml` show your domain, and the
   page source of `/` has `<link rel="canonical" href="https://yourdomain.com"`.

## 6. Test a payment end to end (Stripe test mode)

1. In a private browser window open `https://yourdomain.com`, fill the profile, open the
   dashboard and press **Unlock all → Unlock for $69**.
2. Pay with card `4242 4242 4242 4242`, any future expiry date, any CVC, any postcode.
3. You should land on `/dashboard`, see "Confirming your payment" then **"Payment received"**,
   and every directory is unlocked.
4. In Stripe → Payments the payment shows as succeeded; in Developers → Webhooks the
   `checkout.session.completed` delivery shows **200**.
5. Press Unlock again in another private window and click "back" on the Stripe page: `/pricing`
   should say "Checkout canceled. You were not charged."
6. In a fresh private window, type `https://yourdomain.com/dashboard?paid=true` by hand: it must
   say it **could not confirm** the payment and stay locked.

## 7. Go live

1. Switch Stripe to live mode and repeat step 2 there (live product and price, live secret key,
   live webhook endpoint and its signing secret). Live and test objects are separate.
2. Replace the three Stripe variables in Vercel Production with the live values. Redeploy.
3. `/api/health` should now have no warnings.
4. Buy once with your own card, check it unlocks, then refund yourself in Stripe → Payments.

## 8. Google Search Console

1. search.google.com/search-console → Add property → **URL prefix** `https://yourdomain.com`.
2. Choose **HTML tag**, copy only the `content` value, set it as
   `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in Vercel, redeploy, then press Verify.
   (A **Domain** property verified by DNS also works and needs no variable.)
3. Sitemaps → submit `sitemap.xml`.
4. Optional: URL Inspection on `/` and one `/how-to/...` page → Request indexing.
   `/dashboard` and `/auth` are intentionally `noindex`.

## 9. Last checks before you announce

- Read the home, pricing and affiliates pages once more: every claim should be one you can stand
  behind. The directory counts, DA and traffic figures come from `lib/directories.ts` and are
  hand-entered estimates.
- The affiliate page offers 30% per sale. Only link to it from elsewhere once you have a way to
  track referrals (for example Rewardful or Dub) and pay commissions.
- The Chrome extension in `extension/` is a scaffold and is not published. Before publishing,
  set your domain in `extension/background.js` and `extension/popup.js`.
- Share a link on X or LinkedIn (or use their card validators) to check the social card image.

## Known limits to keep in mind

- Unlocking is remembered in the buyer's browser. If they switch browser or clear data, they
  need to pay again or contact you; you can unlock them by sending
  `https://yourdomain.com/dashboard?paid=true&session_id=<their cs_... session id from Stripe>`.
- Someone with developer tools can set the unlock flag in their own browser. Making that
  impossible needs server-side accounts (the webhook TODO in `app/api/webhook/stripe/route.ts`).
- Directories change their forms; some 1-Click links may not fill every field.
