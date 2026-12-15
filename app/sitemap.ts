import { MetadataRoute } from 'next'
import { directories } from '@/lib/directories'
import { getSiteUrl } from '@/lib/site'

// Public, indexable pages only. /dashboard and /auth are personal pages (noindex).
export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl()
  const lastModified = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/pricing`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${base}/affiliates`, lastModified, changeFrequency: 'monthly', priority: 0.5 },
  ]

  const directoryRoutes: MetadataRoute.Sitemap = directories.map(dir => ({
    url: `${base}/how-to/${dir.id}`,
    lastModified,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  return [...staticRoutes, ...directoryRoutes]
}
