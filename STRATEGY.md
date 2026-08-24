# LaunchList — Full Strategy Doc

## The One-Page App Concept

Input: Product name, URL, logo, description
Output: Auto-fills and submits (or 1-click pre-filled links) to 100+ directories
Pitch: Get 100 backlinks and 5,000 visitors in one click.
Price: $69 one-time (4 sales/day = $276/day)

## Product Strategy Deep Dive

### Why Not Fully Automated?
- CAPTCHAs, form changes, anti-bot, login required
- Maintenance nightmare
- Legal risk
- Instead: Smart Submission Engine = prefill URLs + copy-paste blocks

### Secret Sauce Implementation
We store per-directory paramMapping:
```js
{
  id: "betalist",
  submitUrl: "https://betalist.com/submit",
  paramMapping: { name: "name", url: "url", tagline: "pitch", description: "description" }
}
```
Then:
```
https://betalist.com/submit?name=LaunchList&url=launchlist.com&pitch=Auto-submit...&description=...
```
User clicks, form is already filled. Feels like magic, but just query params.

For sites that don't support prefill, we provide:
```
Name: LaunchList
URL: https://launchlist.com
Tagline: Auto-submit your startup to 100+ directories in 1 click
Description: ...
```
Perfectly formatted for that site's expected fields.

### Tracking
- LocalStorage for MVP: `launchlist_profile` + `launchlist_statuses`
- Future: Supabase tables `profiles` and `submissions`
- Statuses: todo, submitted, approved, rejected
- Progress bar, time saved counter, export JSON

## Directory List Strategy

We need 100 sites with DA and whether they accept query params.

Action steps done:
- Compiled 103 sites across 4 tiers
- Noted DA (24-95), traffic, type, mapping
- Categorized by ROI

### Tier Breakdown for User

Tier 1 Giants: Must submit day 1. Highest traffic. Product Hunt launch can drive 2000+ visitors if top 5. G2/Capterra high DA backlinks for SEO.

Tier 2 SaaS/AI: High-intent users searching for tools. There's An AI For That gets 3M/mo. Futurepedia 2.5M/mo.

Tier 3 Dev/Indie: Community love, fast approval, feedback. Reddit r/SideProject 400K members. Dev.to 5M/mo.

Tier 4 Niche: Long-tail SEO. Easy backlinks. Stack 50+ in one afternoon. DA 24-68 but quantity matters for SEO.

## Pricing Psychology

- $69 one-time > $19/mo subscription
- People only launch once, churn kills subscriptions
- Lifetime creates urgency
- Value: 20h * $25/h = $500 value, sell for $69 = no-brainer
- Guarantee: 7-day money-back if not saving 10h reduces risk

## Launch Playbook

### Meta Launch Week 1
- Use LaunchList to submit LaunchList
- Document on Twitter/X: "I built tool to automate directory submissions, then used it on itself. Here are stats: 100 submissions, 20h saved, traffic spike"
- LinkedIn post with chart
- This is perfect loop — selling launch tool via launch tools

### Product Hunt Week 2
- Prep: logo, 5 screenshots, video demo 60s, first comment with story
- Hunter: find top hunter or self-hunt
- Offer: PH50 for $34 (50% off) for 24h to drive volume
- Goal: Top 5 Product of Day = 2000+ visitors, 50+ sales

### BetaList Week 3
- Submit to BetaList via LaunchList (meta)
- BetaList audience = early adopters who love new tools

### Cold Outreach Ongoing
- Twitter search: "Just launched my SaaS", "Finally shipped", "We just went live"
- DM template: "Congrats on launching! Are you planning to submit it to any directories for backlinks/traffic? I built a tool that pre-fills 100 directories in 1-click. Here's 50% off if it helps: [link]"
- 20 DMs/day = 5-10% conversion = 1-2 sales/day

## Scaling to $250/day

### SEO Programmatic Pages
- For each directory, generate page: /how-to-submit-to-product-hunt, /betalist-alternatives, /product-hunt-vs-betalist
- Template: Why submit, DA/traffic, steps, how LaunchList automates
- 100 pages * 100 searches/mo = 10k organic visits
- 2% conversion * $69 = $13,800/mo potential

### Affiliate Program
- 30% commission = $20.70 per sale
- Indie hackers audience loves recommending tools
- Setup: Rewardful or simple Stripe affiliate via Dub.co
- Provide swipe copy, tweets, banners

### Expand List
- Constantly add new AI directories (new ones launch weekly)
- Email existing users: "We just added 15 new high-DA directories to LaunchList"
- Brings them back, generates testimonials, word of mouth
- Also add newsletters: Ben's Bites, The Rundown, etc.

## Tech Implementation Notes

- Next.js App Router, TypeScript, Tailwind, Shadcn UI
- Supabase free tier: auth + DB for saving progress
- Stripe Payment Link: easiest, no backend needed for MVP
- Vercel hosting free tier
- One-page app: no complex routing, but we added /dashboard, /pricing, /how-to/[slug] for SEO

## Metrics to Track

- Total directories, time saved, avg DA
- User progress: % submitted, % approved
- Conversion: free to $69
- Traffic sources: PH, BetaList, SEO, Twitter DM
- MRR equivalent: sales * $69

## Risks & Mitigations

- Risk: Directories block prefill via query params
  Mitigation: Mark as copy-paste, still valuable. 60% support prefill, 40% copy-paste.

- Risk: Directories change submit URL
  Mitigation: Community reports, monthly audit, easy to update in lib/directories.ts

- Risk: Low approval rate
  Mitigation: Provide tips per directory, quality over quantity, focus on Tier 1-2 first

- Risk: Copycats
  Mitigation: Speed to market, build brand, affiliate program, lifetime deal urgency

---

This is the full blueprint. Now build, launch, document, iterate.
