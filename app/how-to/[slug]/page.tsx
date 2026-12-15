import { directories, tierInfo } from "@/lib/directories"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ExternalLink, CheckCircle } from "lucide-react"
import type { Metadata } from "next"

export function generateStaticParams() {
  return directories.map(d => ({ slug: d.id }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const dir = directories.find(d => d.id === params.slug)
  if (!dir) return { title: "Not found" }
  return {
    title: `How to Submit to ${dir.name} - DA ${dir.da} Guide`,
    description: `Step-by-step guide to submit your startup to ${dir.name}. DA ${dir.da}, estimated traffic ${dir.traffic}. Save about ${dir.estimatedTimeSaved} minutes with LaunchList.`,
    keywords: [`submit to ${dir.name}`, `${dir.name} guide`, "startup directories", dir.name],
    alternates: { canonical: `/how-to/${dir.id}` },
    openGraph: {
      title: `How to Submit to ${dir.name}`,
      description: dir.description,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "LaunchList" }],
    }
  }
}

export default function HowToPage({ params }: { params: { slug: string } }) {
  const dir = directories.find(d => d.id === params.slug)
  if (!dir) return notFound()

  return (
    <div className="container py-12 max-w-4xl">
      <Button asChild variant="ghost" size="sm" className="mb-6"><Link href="/"><ArrowLeft className="h-4 w-4 mr-2" aria-hidden="true" />Back to home</Link></Button>
      
      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">How to Submit to {dir.name}</h1>
          <p className="mt-2 text-muted-foreground">Step-by-step guide to get listed on {dir.name} - DA {dir.da}, estimated traffic {dir.traffic}</p>
          <div className="mt-3 flex gap-2">
            <Badge>DA {dir.da}</Badge>
            <Badge variant="secondary">{dir.traffic}</Badge>
            <Badge variant="outline">{tierInfo[dir.tier].label}</Badge>
          </div>
        </div>
        <Button asChild className="bg-black text-white"><a href={dir.submitUrl} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4 mr-2" aria-hidden="true" />Open {dir.name}</a></Button>
      </div>

      <Card className="mt-8"><CardHeader><CardTitle>Why submit to {dir.name}?</CardTitle></CardHeader><CardContent className="prose prose-sm max-w-none"><p>{dir.description} Estimated traffic: {dir.traffic}. Domain Authority: {dir.da}. A backlink from here helps SEO and can send interested visitors your way on launch day.</p><ul className="mt-4 space-y-2"><li className="flex gap-2"><CheckCircle className="h-4 w-4 text-green-600 mt-0.5 shrink-0" aria-hidden="true" />Free: {dir.free ? "Yes, free submission" : "Paid, but worth it for traffic"}</li><li className="flex gap-2"><CheckCircle className="h-4 w-4 text-green-600 mt-0.5 shrink-0" aria-hidden="true" />Approval: {dir.requiresApproval ? "Requires approval (1-3 days)" : "Instant or fast approval"}</li><li className="flex gap-2"><CheckCircle className="h-4 w-4 text-green-600 mt-0.5 shrink-0" aria-hidden="true" />Time saved with LaunchList: {dir.estimatedTimeSaved} minutes</li></ul></CardContent></Card>

      <Card className="mt-6"><CardHeader><CardTitle>Submission Steps</CardTitle></CardHeader><CardContent className="space-y-4 text-sm">
        <div><strong>1. Prepare your assets:</strong> Logo (512x512), 2-3 screenshots, tagline under 10 words, short description 150 chars, long description 500+ words.</div>
        {dir.type === "prefill"
          ? <div><strong>2. Use the LaunchList 1-Click link:</strong> On your dashboard, fill your profile once, then press "1-Click Submit" on the {dir.name} card. The form opens with your details filled in via the link, for example <code className="bg-zinc-100 px-1 py-0.5 rounded text-xs break-all">{dir.submitUrl}?{Object.values(dir.paramMapping || {}).slice(0, 2).map(p => `${p}=...`).join("&")}</code></div>
          : <div><strong>2. Use the LaunchList copy-paste block:</strong> On your dashboard, fill your profile once, then press "Open Form" on the {dir.name} card and copy your details block into their form.</div>}
        <div><strong>3. Customize for {dir.name}:</strong> {dir.tags.includes("ai") ? "Highlight AI features, mention models used. AI directories love specific use cases." : dir.tags.includes("saas") ? "Mention pricing, integrations, and alternative to competitors." : "Focus on founder story and problem you solve."}</div>
        <div><strong>4. Submit and track:</strong> Mark as Submitted in LaunchList dashboard. Check back in 24-48h. If approved, mark Approved - you got backlink!</div>
      </CardContent></Card>

      <Card className="mt-6 bg-black text-white"><CardContent className="p-6"><h2 className="font-bold">Do this faster with LaunchList</h2><p className="text-sm text-zinc-400 mt-2">Instead of retyping your details into {dir.name} and {directories.length - 1} other forms, fill one profile and LaunchList gives you a pre-filled link or copy-paste block for each. Free for the first 5, $69 once for all.</p><Button className="mt-4 bg-white text-black hover:bg-zinc-100" asChild><Link href="/dashboard">{dir.type === "prefill" ? `Get my pre-filled link for ${dir.name}` : `Get my copy-paste block for ${dir.name}`}</Link></Button></CardContent></Card>

      <div className="mt-8">
        <h2 className="font-bold mb-3">Other directories like {dir.name}</h2>
        <div className="flex gap-2 flex-wrap">{directories.filter(d => d.tier === dir.tier && d.id !== dir.id).slice(0,8).map(d => <Link key={d.id} href={`/how-to/${d.id}`}><Badge variant="outline" className="hover:bg-black hover:text-white cursor-pointer">{d.name}</Badge></Link>)}</div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "HowTo",
          "name": `How to Submit to ${dir.name}`,
          "description": dir.description,
          "totalTime": `PT${dir.estimatedTimeSaved}M`,
          "step": [
            { "@type": "HowToStep", "name": "Prepare assets", "text": "Prepare a logo, 2-3 screenshots, a short tagline and a short and long description." },
            { "@type": "HowToStep", "name": `Open the ${dir.name} form`, "text": `Open the ${dir.name} submission form and fill in your product details.` },
            { "@type": "HowToStep", "name": `Customize for ${dir.name}`, "text": `Adjust your description for the ${dir.name} audience.` },
            { "@type": "HowToStep", "name": "Submit and track", "text": "Submit the form and check back in 24-48 hours to see if it was approved." }
          ]
        })
      }} />
    </div>
  )
}
