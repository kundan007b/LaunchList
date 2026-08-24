import { MetadataRoute } from 'next'
import { directories } from '@/lib/directories'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://launchlist.com'
  
  const staticRoutes = [
    { url: `${base}/`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 1 },
    { url: `${base}/dashboard`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 },
    { url: `${base}/pricing`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.8 },
    { url: `${base}/affiliates`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.6 },
  ]

  const directoryRoutes = directories.map(dir => ({
    url: `${base}/how-to/${dir.id}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  return [...staticRoutes, ...directoryRoutes]
}
