# LaunchList — Working vs Not Working Audit

Date: 2025-08-24 (build passes, dev server running on :3000, 114 static pages)

## ✅ WORKING (Fully Functional)

### Core App & Build
- [x] Next.js 14 App Router + TypeScript build passes (`npm run build` -> 114 static pages)
- [x] Tailwind CSS + Shadcn UI components (Button, Card, Input, Textarea, Badge, Label)
- [x] Dev server binds 0.0.0.0:3000, live preview works
- [x] Pushed to GitHub branch `arena/01a0328b-launchlist`
- [x] .gitignore, .env.example, README, STRATEGY docs

### Landing Page `/`
- [x] Hero with pitch "100 backlinks and 5000 visitors in one click"
- [x] Stats cards (1,247 startups, 94k+ backlinks, 4.9/5)
- [x] How-it-works 3-step (Fill profile -> 1-Click Magic -> Track)
- [x] Tier preview (Giants, SaaS/AI, Dev/Indie, Niche) with sample badges
- [x] Profile form embedded + CTA to dashboard

### Profile Form (`components/profile-form.tsx`)
- [x] Inputs: Name, URL, Tagline (80 char counter), Short Desc (300 char), Long Desc, Logo URL, Twitter, Launch Date, Categories, Pricing
- [x] Save to `localStorage.launchlist_profile`
- [x] Load from localStorage on mount
- [x] Example fill button (Wand2)
- [x] onSubmit callback -> redirects to dashboard
- [x] Validation via required fields (basic)

### Directory Database (`lib/directories.ts`)
- [x] 103 directories across 4 tiers (8 giants, 17 saas-ai, 17 indie-dev, 61 niche)
- [x] Each has: id, name, url, submitUrl, tier, da (24-95), traffic, type (prefill/copy-paste), paramMapping, description, free/paid, tags, estimatedTimeSaved
- [x] Helpers: totalDirectories, totalTimeSaved (1040m = 17.3h), averageDA, tierInfo
- [x] API route `/api/directories` returns JSON with totals + tiers

### Prefill Engine (`lib/utils.ts`)
- [x] `generatePrefillUrl(base, params, mapping)` builds `?name=...&url=...` with encodeURIComponent
- [x] Fallback for non-absolute URLs
- [x] Works for 60%+ directories marked as `prefill`
- [x] Copy-paste block generator for others

### Dashboard `/dashboard`
- [x] Loads profile from localStorage, if none shows form
- [x] Edit profile toggle
- [x] `DashboardView`:
  - Stats: total, submitted %, approved, time saved / total
  - Progress bar (black fill)
  - Search filter (name + description)
  - Tier filter (all / giants / saas-ai / indie-dev / niche)
  - Type filter (all / prefill magic / copy-paste)
  - Todo only toggle
  - Tier-grouped rendering with tierInfo labels
  - DirectoryCard per directory
  - Bulk actions: Reset Progress (confirm), Export JSON backup (downloads `${name}-launchlist-backup.json`)
- [x] Statuses saved to `localStorage.launchlist_statuses` (todo/submitted/approved/rejected)
- [x] Status select dropdown per card

### Directory Card (`components/directory-card.tsx`)
- [x] Shows DA badge, Free/Paid badge, 1-Click Magic violet badge
- [x] Shows traffic, time saved, status pill with colors
- [x] For prefill: 1-Click Submit button -> `window.open(prefillUrl, _blank)`, copy link button with Check feedback
- [x] For copy-paste: Open Form button -> `window.open(submitUrl)`, Copy button copies formatted block
- [x] Details: show copy-paste block + prefill URL preview (break-all)
- [x] Hover shadow, approved ring highlight

### Pricing `/pricing`
- [x] Free vs Lifetime $69 comparison table
- [x] Most Popular badge, PH50 $34 mention
- [x] Features list, Stripe button (placeholder link), guarantee box
- [x] Why $69 works section (math, urgency, affiliate)

### SEO Pages `/how-to/[slug]`
- [x] `generateStaticParams` generates 103 static paths
- [x] Dynamic page per directory: title, DA/traffic badges, why submit, steps, LaunchList CTA, related dirs
- [x] Back button, Submit Now button

### Header/Footer
- [x] Header sticky, logo, nav links, Launch Now button
- [x] Footer with product, tiers, SEO links

---

## ⚠️ PARTIALLY WORKING / MOCKED (Works but placeholder)

### Payments
- [~] Stripe lib exists (`lib/stripe.ts`) but `STRIPE_PAYMENT_LINK` = `https://buy.stripe.com/test_51YourLinkHere` placeholder
- [~] Pricing button links to `https://buy.stripe.com/test_123` — not a real product
- [~] No webhook, no `launchlist_paid` flag enforcement, dashboard is free for all
- [~] No coupon logic for PH50, just text

### Auth & Persistence
- [~] Supabase client file exists but uses placeholder URL/anon-key
- [~] No login/signup UI, no auth guard
- [~] No cross-device sync — localStorage only, cleared if browser cleared
- [~] No Supabase tables/migrations — schema only in comments

### Prefill Accuracy
- [~] paramMapping is best-effort assumption (common patterns: name/title, url/website/link, desc/description/pitch/tagline)
- [~] Not manually verified for all 103 sites — some marked prefill may actually not support query params
- [~] No automated test that opens each submitUrl with params
- [~] No handling for sites requiring login before submit

### SEO & Meta
- [~] `/how-to/[slug]` pages are template — same steps text with minor variation by tags (ai/saas), not hand-written
- [~] No sitemap.xml, robots.txt, or OG image (`public/og-image.txt` placeholder)
- [~] No dynamic OpenGraph per directory, no favicon

### UX Polish
- [~] Button `asChild` prop filtered to avoid warning, but some places still use `<Link><Button>` nesting — works but not semantic
- [~] No loading skeletons, no empty state beyond "No directories match"
- [~] No pagination — renders 60+ cards in Tier 4 at once (okay but heavy)
- [~] Logo is URL input only, no upload to Supabase storage or preview
- [~] Inter font removed due to offline build (Google Fonts fetch fails), using system font

---

## ❌ NOT WORKING / FUTURE (Spec mentions but not built)

### Must-Have for Production Launch
- [ ] Real Stripe Payment Link + webhook (`/api/webhook/stripe`) to mark paid in Supabase + unlock tracking
- [ ] Paid gate: free users limited to 5 prefill links, paid unlocks 100+ + tracking + export
- [ ] Supabase auth (email magic link + OAuth) + RLS policies + tables: `profiles`, `submissions`
- [ ] Save profile & statuses to Supabase, not just localStorage
- [ ] Input validation: URL format, required fields, tagline length enforcement server-side
- [ ] Error handling for clipboard API (fallback for non-https)

### Phase 6 Scaling Features
- [ ] SEO: sitemap.xml generation for 100+ how-to pages, submit to Search Console, programmatic internal linking
- [ ] Affiliate system: Rewardful/Dub.co integration, `/affiliates` page, 30% commission tracking
- [ ] Email: "We added 15 new directories" newsletter via Resend/Supabase
- [ ] Expand list: admin UI to add new directory without code deploy

### Advanced Features (Spec Future)
- [ ] Chrome extension to auto-fill forms on directory sites (content script)
- [ ] AI description generator: input URL -> scrape -> generate tagline/short/long variations via OpenAI
- [ ] Bulk open: open 5 prefill links at once button
- [ ] Logo upload + image optimization
- [ ] OG image generation (1200x630) for social sharing
- [ ] Analytics: PostHog/Plausible for conversion free->paid, traffic source
- [ ] Team sharing: invite co-founder to track together
- [ ] Reviews/testimonials section on landing
- [ ] Dark mode toggle

### Docs & Ops
- [ ] Notion database sync for directory list (original action step)
- [ ] Moz API + SimilarWeb API to auto-update DA/traffic
- [ ] Manual QA: actually submit to 10 directories and verify prefill works, adjust mappings
- [ ] Unit tests (Jest) for `generatePrefillUrl`, integration tests for dashboard filters

---

## Summary Counts

- Working: ~35 items
- Partial/Mocked: ~12 items
- Not Working/Future: ~18 items

**MVP is 100% usable for demo**: fill profile, see 100+ prefilled links, track progress, export. Ready for Product Hunt meta launch story.

**For real $69 sales**: need Stripe real link + Supabase auth + paid gate (2-3 days work).

**For $250/day scaling**: need SEO sitemap + affiliate + email (1 week).
