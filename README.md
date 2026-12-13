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

No keys or accounts are needed to try it. Without any settings the app runs in **local/test mode**:

| Part | Local/test mode (no settings) | With settings |
|---|---|---|
| Profile and progress | Saved in your browser | Same |
| Login (`/auth`) | Browser-only account | Real accounts with Supabase |
| Payment (Unlock $69) | Unlocks without paying, with a "Test mode" note | Real Stripe payment |

## Using LaunchList

1. **Fill your profile.** Only name, URL, tagline and short description are required. Press **See example** to see a filled one, or **Draft text** to get editable starter text for the tagline and descriptions.
2. **Open the dashboard** (`/dashboard`). Start with Tier 1. Press **1-Click Submit** or **Open Form** on a card, send the form on the directory's site, then set the card to **Submitted**.
3. **Bulk Open** opens the next 5 unlocked 1-Click links in new tabs. If only one tab opens, allow pop-ups for the site.
4. **Export Progress** downloads a JSON backup. Progress lives in your browser, so export before clearing browser data.

The free plan unlocks the first 5 directories. Unlocking all of them costs $69 once.

## Settings (optional)

Copy `.env.example` to `.env.local` and fill in only what you need. Restart `npm run dev` after changing it.

**Payments: pick one option.**
- **Stripe Checkout (recommended):** set `STRIPE_SECRET_KEY` and `STRIPE_PRICE_ID` (the ID of your $69 one-time price). Buyers return to `/dashboard?paid=true` and are unlocked.
- **Stripe Payment Link:** set `NEXT_PUBLIC_STRIPE_PAYMENT_LINK`, and in Stripe set the link's "After payment" redirect to `https://YOUR_SITE/dashboard?paid=true`.
- **Webhook:** point a Stripe webhook at `https://YOUR_SITE/api/webhook/stripe` and set `STRIPE_WEBHOOK_SECRET`. Once it is set, unsigned requests are refused.

**Accounts:** create a free Supabase project, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, run `supabase/migrations/001_init.sql` in the SQL editor, and turn on email login.

**SEO:** set `NEXT_PUBLIC_SITE_URL` to your live address and, if you use Google Search Console, `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`.

To see which payment settings the server picked up, open `/api/checkout` in your browser.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the app at http://localhost:3000 |
| `npm test` | Run the tests |
| `npm run lint` | Check the code style |
| `npm run typecheck` | Check TypeScript types |
| `npm run check` | All of the above plus a production build: run before deploying |
| `npm run build` then `npm start` | Production build and server |

Deploy to Vercel with `vercel --prod` and add the same settings as environment variables there.

## Known limits

- Unlocking is stored in the browser, so a determined user can unlock without paying. Making it airtight needs the webhook to mark buyers as paid in Supabase (a TODO in `app/api/webhook/stripe/route.ts`).
- The 1-Click field mappings are best effort. Directories change their forms, so some links may open without every field filled.
- The DA and traffic numbers are hand-entered estimates.

## Project layout

```
app/                 pages: / , /dashboard, /pricing, /auth, /affiliates, /how-to/[slug]
app/api/             /api/directories, /api/checkout, /api/webhook/stripe
components/          profile form, dashboard, directory card, buy button, ui/*
lib/directories.ts   the directory database (add new directories here)
lib/utils.ts         prefill link builder, validation, helpers
lib/stripe.ts        checkout helper
lib/supabase.ts      Supabase client (only used when configured)
extension/           Chrome extension scaffold (see extension/README.md)
__tests__/           tests (npm test)
```

### Adding a directory

Add an entry to `lib/directories.ts`. For a 1-Click directory set `type: "prefill"` and a `paramMapping` from our field names (`name`, `url`, `tagline`, `description`, `longDescription`) to the site's query parameter names. `npm test` checks that ids are unique and every mapping is valid.

Business and launch notes live in `STRATEGY.md` and `docs/`.

## License

MIT
