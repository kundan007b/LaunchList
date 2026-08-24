# LaunchList — Auto-Submit Your Startup to 100+ Directories

> **Pitch:** Get 100 backlinks and 5,000 visitors in one click. Save 20 hours of boring copy-pasting.

The Problem: New startups need backlinks and traffic. Manually submitting to 100 directories (Product Hunt, BetaList, etc.) takes 20+ boring hours.

The Solution: Smart Submission Engine — not fully automated (nightmare to maintain), but **1-Click prefilled links** via query parameters + perfect copy-paste blocks.

Price: $69 one-time lifetime. 4 sales/day = $276/day. Easier than subscriptions!

## 🚀 Live Demo

- Landing: `/` — hero, tier explanation, profile form
- Dashboard: `/dashboard` — 100+ directories, filters, tracking
- Pricing: `/pricing` — $69 lifetime pitch
- SEO pages: `/how-to/[slug]` — programmatic SEO for every directory (e.g. `/how-to/product-hunt`)

API: `/api/directories` — JSON of all directories

## ✨ Features

### Phase 1 — Product Strategy
- **Input Page:** Master profile (Name, URL, Tagline, Description, Logo, Founder Twitter, Launch Date, Categories, Long Description, Pricing)
- **Output Page:** Dashboard of 100+ directories with:
  - For prefill-able sites: `1-Click Submit` button opens form already filled via `?name=...&url=...&desc=...`
  - For others: `Copy-Paste` block perfectly formatted for that site
- **Tracking:** Todo / Submitted / Approved / Rejected, progress bar, time saved, export JSON
- **Secret Sauce:** Query param mapping per directory. Feels like magic.

### Phase 3 — The Directory List (103 sites)
- **Tier 1 Giants (8):** Product Hunt, BetaList, Hacker News, AppSumo, G2, Capterra, Indie Hackers, Uneed — DA 68-95, 400K-10M/mo
- **Tier 2 SaaS/AI (17):** There's An AI For That, Futurepedia, SaaSHub, Toolify, MicroLaunch, TopAI.tools, FutureTools... 
- **Tier 3 Dev/Indie (17):** Dev.to, Hashnode, IndiePage, SideProjectors, Reddit communities (r/SideProject, r/SaaS, r/IndieHackers, r/MicroSaaS, r/Artificial), Peerlist, Wellfound, Crunchbase, AlternativeTo, Slant
- **Tier 4 Niche (60+):** StartupStash, StartupBase, Launching Next, BetaPage, KillerStartups, StackShare, F6S, StartupBlink, etc.

Each entry has: DA, traffic, type (prefill/copy-paste), paramMapping, description, free/paid, tags, estimatedTimeSaved.

### Phase 2 — Tech Stack
- Next.js 14 App Router + TypeScript
- Tailwind CSS + Shadcn UI (custom Button, Card, Input, Textarea, Badge, Label)
- Supabase ready (client in `lib/supabase.ts`, localStorage MVP now)
- Stripe Payment Link ready (`lib/stripe.ts`)
- Vercel hosting ready

### Phase 4 — Pricing & Offer
- $69 lifetime, 7-day money-back if not saving 10h
- Hook: "Save 20 hours. Get your first 1,000 users for $69."
- PH50 code: $34 for 24h on Product Hunt launch

## 🛠️ Setup

```bash
npm install
npm run dev  # http://localhost:3000
```

Env vars (optional for MVP, needed for prod):
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
NEXT_PUBLIC_STRIPE_PAYMENT_LINK
```

Deploy to Vercel: `vercel --prod`

## 📈 Phase 5 — Launch Strategy (from spec)

**Week 1 Meta Launch:** Use LaunchList to submit LaunchList to all 100 dirs. Document traffic spike on Twitter/X and LinkedIn.

**Week 2 Product Hunt:** Aim Top 5 Product of Day. Offer PH50 $34 discount for 24h.

**Week 3 BetaList:** Feature product.

**Ongoing Cold Outreach on Twitter:** Search "Just launched my SaaS", "Finally shipped". DM: "Congrats! Planning to submit to directories for backlinks? I built tool that pre-fills 100 dirs in 1-click. 50% off: [link]"

## 📈 Phase 6 — Scaling to $250/day

- **SEO Programmatic Pages:** `/how-to/[slug]` auto-generated for every directory. Captures Google search traffic for "how to submit to Product Hunt" etc.
- **Affiliate Program:** 30% commission ($20.70 per sale). Indie hackers love recommending. Use Rewardful or Stripe affiliates.
- **Expand List:** Constantly add new AI directories. Email existing users: "We just added 15 new high-DA directories."

## 🧠 How Prefill Magic Works

```ts
generatePrefillUrl(base, profile, mapping)
// Example: 
// Input: { name: "LaunchList", url: "https://launchlist.com" }
// Mapping: { name: "title", url: "link" }
// Output: https://directory.com/submit?title=LaunchList&link=https%3A%2F%2Flaunchlist.com
```

Not all directories support query params — we mark those as `copy-paste` and give perfect block.

## 📁 Project Structure

```
/app
  /layout.tsx, /page.tsx, /globals.css
  /dashboard/page.tsx
  /pricing/page.tsx
  /how-to/[slug]/page.tsx
  /api/directories/route.ts
/components
  /ui/* (shadcn)
  /profile-form.tsx
  /directory-card.tsx
  /dashboard.tsx
  /header.tsx, /footer.tsx
/lib
  directories.ts (100+ list)
  utils.ts (cn, generatePrefillUrl, ProductProfile)
  supabase.ts, stripe.ts
```

## 💡 Future Enhancements

- Supabase auth + RLS to save progress cross-device
- Stripe webhook to unlock paid features
- Chrome extension to auto-fill forms (next level)
- Email sequence: Day 1 welcome, Day 3 "You submitted 5/100", Day 7 "We added 15 new dirs"
- AI description generator: input URL, scrape + generate tagline/description variations
- Bulk open: open 5 prefill links at once

## 📝 License

MIT — Build your own LaunchList!

---

Built for indie hackers who hate busywork. Save 20 hours. Get 100 backlinks. 🚀
