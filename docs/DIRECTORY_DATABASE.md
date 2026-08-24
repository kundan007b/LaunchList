# Directory Database - 103 Sites

This is the core asset. Each directory is an object with DA, traffic, prefill support.

## Tier 1: Giants (8)
- Product Hunt DA91 5M/mo
- BetaList DA68 400K/mo
- Hacker News DA90 10M/mo
- AppSumo DA73 2M/mo
- G2 DA82 8M/mo
- Capterra DA84 6M/mo
- Indie Hackers DA70 1M/mo
- Uneed DA45 250K/mo

## Tier 2: SaaS/AI (17)
There's An AI For That DA62 3M, Futurepedia DA58 2.5M, SaaSHub DA60 800K, Toolify DA55 1.2M, MicroLaunch DA42 300K, TopAI.tools DA48 600K, AI Tools Directory DA38 200K, FutureTools DA54 1M, AI Bot Tools DA35 150K, etc.

## Tier 3: Dev/Indie (17)
Dev.to DA80 5M, Hashnode DA72 2M, IndiePage DA34 50K, SideProjectors DA48 100K, Reddit communities DA92 20M each, Peerlist DA42 200K, Wellfound DA76 3M, Crunchbase DA86 5M, AlternativeTo DA74 4M, Slant DA62 500K

## Tier 4: Niche (60+)
StartupStash DA54 150K, StartupBase DA40 70K, Launching Next DA50 120K, BetaPage DA44 100K, KillerStartups DA58 200K, StackShare DA66 800K, F6S DA64 500K, etc.

Total: 103 directories, avg DA 45, total time saved 1040 minutes = 17.3 hours (we claim 20h with buffer).

## How to add new directory

Edit lib/directories.ts:

```ts
{
  id: "new-dir",
  name: "New Dir",
  url: "https://newdir.com",
  submitUrl: "https://newdir.com/submit",
  tier: "niche",
  da: 35,
  traffic: "50K/mo",
  type: "prefill", // or "copy-paste"
  paramMapping: { name: "name", url: "url", description: "desc" },
  description: "Description",
  requiresApproval: true,
  free: true,
  tags: ["saas"],
  estimatedTimeSaved: 8,
}
```

Then rebuild, SEO page auto-generates via generateStaticParams.

## Scraping/Compiling Process (original plan)

- Use Notion database with columns: Name, URL, Submit URL, DA (via Moz API), Traffic (via SimilarWeb), Prefill? (test query params), Free/Paid, Tags
- Scrape Product Hunt collections, "Top AI directories" lists, Awesome lists on GitHub
- Validate each submit URL manually once
