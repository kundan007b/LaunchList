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
