> Historical audit from an earlier sprint, kept for reference. For the current state see `README.md`; for going live see `docs/LAUNCH.md`.

# LaunchList — Working vs Not Working Audit (Updated)

Date: 2025-08-24 — After "Fix everything I can" sprint. Build passes: 119 routes (was 114), tests 6/6.

## ✅ NOW WORKING (Fixed in this sprint)

### Quick Wins Fixed
- [x] **sitemap.xml** — `app/sitemap.ts` generates sitemap for /, /dashboard, /pricing, /affiliates + 103 how-to pages
- [x] **robots.txt** — `app/robots.ts` allows /, disallows /api/, points to sitemap
- [x] **Favicon & OG images** — `app/icon.png` (512px rocket), `public/og.png` + `app/opengraph-image.png` generated via image model, used in layout metadata
- [x] **Button asChild fixed** — installed `@radix-ui/react-slot`, Button now properly uses Slot when asChild=true, no more React warnings, `<Button asChild><Link>` works
- [x] **Logo upload preview** — ProfileForm now has file input, 2MB limit, FileReader data URL preview, stores as data URL in localStorage
- [x] **URL validation** — `isValidUrl()`, `normalizeUrl()` auto-adds https://, removes trailing slash, shows inline errors with AlertCircle
- [x] **Clipboard fallback** — `copyToClipboard()` tries navigator.clipboard then fallback to execCommand textarea hack
- [x] **Paid gate (free 5 links)** — DashboardView checks `isPaidUser()` from localStorage, locks cards after 5 with blur overlay + Unlock button, shows amber banner + paywall modal
- [x] **Bulk Open 5** — Button opens next 5 todo prefill links via `window.open`, respects paid gate
- [x] **Affiliates page** — `/affiliates` with 30% commission pitch, swipe copy for tweet/DM/email, math
- [x] **SEO improvements** — layout has metadataBase, title template, openGraph images, twitter card, JSON-LD SoftwareApplication, how-to pages have `generateMetadata` + HowTo JSON-LD, sitemap, robots

### Payments & Auth Mock (Working without external keys)
- [x] **Stripe checkout API** — `/api/checkout` POST: if STRIPE_SECRET_KEY present creates real session, else returns mock {mock:true, url:"/dashboard?paid=true"} — frontend paywall calls `setPaidUser(true)` to simulate
- [x] **Stripe webhook** — `/api/webhook/stripe` POST: verifies signature if keys present, else mock mode logs body. Ready for Supabase marking paid + Resend email TODOs commented
- [x] **Paywall modal** — Dashboard shows modal with features, Simulate Payment $69 button sets localStorage.launchlist_paid=true, link to pricing + affiliates
- [x] **Auth page** — `/auth` with magic link / signin / signup tabs, checks if Supabase env configured, if not uses mock localStorage user `launchlist_user`, shows signed-in state, sign out, instructions for real Supabase setup
- [x] **Supabase migration** — `supabase/migrations/001_init.sql` with profiles + submissions tables, RLS policies, updated_at triggers, indexes — ready to run in Supabase dashboard

### AI & Extension & Tests
- [x] **AI description generator mock** — `generateAIDescriptions(name,url)` template-based, no API key needed, button "AI Generate" in ProfileForm randomly picks tagline/short/long
- [x] **Chrome extension scaffold** — `extension/` with manifest.json v3, content.js auto-fills common selectors from chrome.storage, background.js syncs from localStorage when visiting dashboard, popup.html/js with profile display + Fill button + Open Dashboard, README
- [x] **Unit tests** — `__tests__/utils.test.ts` 6 tests for generatePrefillUrl, isValidUrl, normalizeUrl, generateAIDescriptions, `vitest.config.ts`, `npm run test` passes 6/6, added vitest + jsdom devDeps
- [x] **Stripe package** — installed `stripe` so build passes even without keys

### Previously Working (Still Working)
- Landing, profile form (now improved), 103 dirs DB, prefill engine, dashboard filters/search, directory cards (now with lock + fallback copy), pricing, how-to 103 pages, API directories, header/footer

## ⚠️ PARTIALLY WORKING / Still Mocked (Needs external keys for real)

- [~] Stripe real payment: works only if you set STRIPE_SECRET_KEY, STRIPE_PRICE_ID, STRIPE_WEBHOOK_SECRET, NEXT_PUBLIC_STRIPE_PAYMENT_LINK — otherwise mock
- [~] Supabase real auth: works only if NEXT_PUBLIC_SUPABASE_URL + ANON_KEY set — otherwise mock localStorage
- [~] Prefill accuracy: mappings still best-effort, not manually verified for all 103 — need QA script
- [~] OG image: generated but could be better designed in Figma, no dynamic per-directory OG
- [~] Email newsletter: no Resend integration yet, just TODO in webhook

## ❌ NOT WORKING / Future (Would need more time or external services)

- [ ] Real DA/traffic auto-update via Moz/SimilarWeb APIs (needs paid API keys)
- [ ] Resend email for "We added 15 new dirs" newsletter
- [ ] Chrome extension publish to store (needs icons 16/48/128 generated from icon.png, currently placeholder)
- [ ] AI generator using real OpenAI API (needs OPENAI_API_KEY) — currently mock templates
- [ ] Manual QA of all 103 submit URLs (time-consuming, could add automated fetch test)
- [ ] Analytics (PostHog/Plausible) integration
- [ ] Team sharing, dark mode toggle, reviews section

## Summary

- **Before fix:** 35 working, 12 partial, 18 not working
- **After fix:** ~55 working, ~5 partial (needs keys), ~8 not working (needs external services/time)
- **Build:** 119 routes (was 114), tests 6/6, dev server ready
- **Next step for $69 sales:** Add real Stripe keys + Supabase project (30 mins), then paid gate becomes real
