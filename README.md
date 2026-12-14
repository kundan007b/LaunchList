# LaunchList

Submit your startup to 100+ directories (Product Hunt, BetaList, Hacker News and more) without typing the same details 100 times.

You fill in one product profile. LaunchList then gives you, for every directory:
- a **1-Click link** that opens the directory's form already filled in, where the site supports it, or
- a **copy-paste block** with all your details, for sites that don't,

and a tracker (Todo, Submitted, Approved, Rejected) so you know where you stand.

## Quick start (2 minutes)

You need **Node.js 18.17 or newer** (Node 20 recommended, see `.nvmrc`).

```bash
npm install
npm run dev
```

Open http://localhost:3000, fill in your product profile and press **Save & Generate My Links**.

No keys or accounts are needed to try it. Without any settings `npm run dev` runs in **local/test mode**:

| Part | Local/test mode (no settings) | With settings |
|---|---|---|
| Profile and progress | Saved in your browser | Same |
| Login (`/auth`) | Browser-only account (link hidden in the header) | Real accounts with Supabase |
| Payment (Unlock $69) | Unlocks without paying, with a "Test mode" note | Real Stripe payment, checked with Stripe before unlocking |

A **production build** (`npm run build`, Vercel) never unlocks for free: without Stripe keys the
Unlock button shows "Payments are not available". For a demo deploy without Stripe you can set
`ENABLE_TEST_CHECKOUT=true` (never on your live site).

**Going live?** Follow [docs/LAUNCH.md](docs/LAUNCH.md): Stripe, Vercel, domain, Search Console
and a test payment, step by step.

## Using LaunchList

1. **Fill your profile.** Only name, URL, tagline and short description are required. Press **See example** to see a filled one, or **Draft text** to get editable starter text for the tagline and descriptions.
2. **Open the dashboard** (`/dashboard`). Start with Tier 1. Press **1-Click Submit** or **Open Form** on a card, send the form on the directory's site, then set the card to **Submitted**.
   **Next up** above the list always points at the next directory to do.
3. **Bulk Open** opens the next 5 unlocked 1-Click links in new tabs. If only one tab opens, allow pop-ups for the site. After sending the forms, press **Mark these Submitted** to update them all at once.
4. **Track your backlinks.** When a listing goes live, paste its address on the card. LaunchList checks the page for a link to your site, says whether it is dofollow or nofollow, and moves the card to Approved by itself. Listings are re-checked once a day when you open the dashboard, so you hear about links that disappear. The **Backlinks** panel lists what needs you (follow-ups after 14 days, lost links, missing listing addresses) and downloads a **CSV report** and **calendar reminders** for follow-ups.
5. **Export Progress** downloads a JSON backup and **Import Backup** restores it. Progress lives in your browser, so export before clearing browser data or switching computers.

The free plan unlocks the first 5 directories. Unlocking all of them costs $69 once.

## Settings (optional)

Copy `.env.example` to `.env.local` and fill in only what you need. Restart `npm run dev` after changing it.

**Payments: pick one option.**
- **Stripe Checkout (recommended):** set `STRIPE_SECRET_KEY` and `STRIPE_PRICE_ID` (the ID of your $69 one-time price, `price_...`). Buyers return to `/dashboard?paid=true&session_id=...`; the server asks Stripe that the session is paid for that price before the dashboard unlocks.
- **Stripe Payment Link:** set `NEXT_PUBLIC_STRIPE_PAYMENT_LINK`, and in Stripe set the link's "After payment" redirect to `https://YOUR_SITE/dashboard?paid=true&session_id={CHECKOUT_SESSION_ID}`. Also set `STRIPE_SECRET_KEY` so the payment can be checked.
- **Webhook:** point a Stripe webhook at `https://YOUR_SITE/api/webhook/stripe` and set `STRIPE_WEBHOOK_SECRET`. Once it is set, unsigned requests are refused.

**Contact:** set `NEXT_PUBLIC_CONTACT_EMAIL` to the address for support and refund requests. It shows in the footer, on `/pricing` and on `/affiliates`.

**Accounts:** create a free Supabase project, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, run `supabase/migrations/001_init.sql` in the SQL editor, and turn on email login.

**SEO:** set `NEXT_PUBLIC_SITE_URL` to your live address and, if you use Google Search Console, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.

To see which settings the server picked up, open `/api/health` in your browser: it lists the payment mode and plain-language warnings (never key values). The same warnings are printed during `npm run build` and `npm start`.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the app at http://localhost:3000 (this computer only; add `-- -H 0.0.0.0` to open it from your phone on the same network) |
| `npm test` | Run the tests |
| `npm run lint` | Check the code style |
| `npm run typecheck` | Check TypeScript types |
| `npm run check` | All of the above plus a production build: run before deploying |
| `npm run check:directories` | Opens every directory's submit page and lists dead or moved ones (needs Node 22.18+ and internet; add `-- --out report.md` to save the report) |
| `npm run build` then `npm start` | Production build and server (port 3000, or `PORT`) |

Deploy to Vercel with `vercel --prod` and add the same settings as environment variables there.

## Known limits

- Unlocking is stored in the browser after the server has checked the payment with Stripe. Someone with developer tools can still set the flag by hand, and a buyer who switches browser has to use their session link again. Making it airtight needs server-side accounts (the webhook TODO in `app/api/webhook/stripe/route.ts`).
- Supabase accounts sign people in but do not sync profiles or progress yet.
- The 1-Click field mappings are best effort. Directories change their forms, so some links may open without every field filled.
- The DA and traffic numbers are hand-entered estimates.

## Project layout

```
app/                 pages: / , /dashboard, /pricing, /auth, /affiliates, /how-to/[slug]
app/api/             /api/directories, /api/checkout (+ /verify), /api/webhook/stripe, /api/health
components/          profile form, dashboard, directory card, buy button, ui/*
lib/directories.ts   the directory database (add new directories here)
lib/utils.ts         prefill link builder, validation, helpers
lib/stripe.ts        checkout and payment-check helpers (browser side)
lib/env-checks.mjs   configuration checks used by /api/health and the build
lib/site.ts          site address and contact email from the environment
lib/backup.ts        reads Import Backup files
lib/supabase.ts      Supabase client, loaded only when configured
extension/           Chrome extension scaffold (see extension/README.md)
__tests__/           tests (npm test)
```

### Adding a directory

Add an entry to `lib/directories.ts`. For a 1-Click directory set `type: "prefill"` and a `paramMapping` from our field names (`name`, `url`, `tagline`, `description`, `longDescription`) to the site's query parameter names. `npm test` checks that ids are unique and every mapping is valid.

Launch steps are in `docs/LAUNCH.md`. Business notes live in `STRATEGY.md` and `docs/LAUNCH_CHECKLIST.md`.

## License

MIT
