# Technical Documentation

## Architecture

One-page app but with App Router for SEO.

- `/` landing + profile form
- `/dashboard` main product
- `/pricing` conversion
- `/how-to/[slug]` SEO programmatic

## State Management

MVP uses localStorage:
- `launchlist_profile`: ProductProfile JSON
- `launchlist_statuses`: Record<directoryId, status>
- `launchlist_paid`: "true" once the payment was confirmed (see `/api/checkout/verify`)
- `launchlist_tracking`: Record<directoryId, TrackingEntry> (`lib/tracking.ts`): submit/approve times, listing URL and the last backlink check. Included in Export Progress backups.

No backend needed for demo. Upgrade path to Supabase:

```ts
// lib/supabase.ts loads the client on demand (only when configured)
const supabase = await getSupabase()
const { data, error } = await supabase.auth.signUp({ email, password })
// Save profile:
await supabase.from('profiles').upsert({ id: user.id, ...profile })
// Save statuses:
await supabase.from('submissions').upsert({ user_id, directory_id, status })
```

## Prefill Engine

Core function in lib/utils.ts:

```ts
generatePrefillUrl(base, params, mapping)
```

Example mapping per directory tells us which query param they accept for name, url, etc.

We tested common patterns:
- `?name=`, `?title=`, `?url=`, `?website=`, `?link=`, `?desc=`, `?description=`, `?pitch=`, `?tagline=`

Some sites use different: we map accordingly.

If site doesn't support prefill, type = "copy-paste" and we show formatted block.

## Components

- `ProfileForm`: controlled inputs, saves to localStorage, calls onSubmit
- `DirectoryCard`: builds prefill URL, shows copy buttons, status select, details
- `DashboardView`: filters, search, tier grouping, stats, progress bar
- `Header`, `Footer`: simple

## Styling

Tailwind + Shadcn UI primitives (Button, Card, Input, Textarea, Badge, Label)

No external UI library to keep fast and cheap.

## Build

`npm run build` generates 114 static pages (1 landing, 1 dashboard, 1 pricing, 103 how-to, 1 api, 1 not-found)

Deploy to Vercel: zero config, free tier.

## Backlink automation

- `lib/backlinks.ts`: finds links to the user's site in a listing page (direct links, subdomains, directory redirect links), reads `rel` (nofollow / ugc / sponsored), `<meta name="robots">` and `X-Robots-Tag`, and returns a `BacklinkResult` (live / missing / unreachable / invalid, dofollow yes/no).
- `POST /api/backlinks/check` `{ siteUrl, items: [{ directoryId, listingUrl }] }`: fetches each listing page (GET only, never submits anything). A listing must be on its directory's own site (`allowedListingHosts`), redirects are followed by hand and re-checked at every hop, pages are read up to 2 MB with a 10 s timeout, 4 at a time, at most 20 per request and 120 per IP per 10 minutes.
- Dashboard (`components/dashboard.tsx`): pasting a listing URL checks it at once; listings are re-checked in the background once a day when the dashboard opens; a live link moves the card to Approved; the Backlinks panel lists what needs attention (lost links, follow-ups after 14 days, missing listing URLs, pages that block checks, nofollow links) and downloads a CSV report and `.ics` follow-up reminders. After Bulk Open, one click marks the opened directories Submitted.
- `npm run check:directories` (`scripts/check-directories.mjs` + `lib/directory-health.ts`, Node 22.18+): opens every submit page and reports dead, moved and blocked directories, so `lib/directories.ts` stays current. `-- --out report.md` writes a Markdown report.

Limits: pages that only render with JavaScript, or that block bots (often Product Hunt, G2, Capterra), come back as "Check by hand". Backlink data lives in the browser like the rest of the progress.

## Future Improvements

- Chrome extension: content script detects form fields and auto-fills from profile
- AI description generator: scrape URL, generate variations via OpenAI
- Bulk open: open 5 tabs at once
- Email alerts: when new directories added
- API: allow programmatic submission
- Team: share progress with co-founder

## Security

- No sensitive data stored
- localStorage only
- Supabase RLS when upgraded
- Stripe payment link secure
