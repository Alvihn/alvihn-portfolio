import type { MetadataRoute } from "next"
import { projects } from "@/data/projects"
import { siteUrl } from "@/data/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    ...projects.map(({ slug }) => ({
      url: `${siteUrl}/work/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ]
}

export const dynamic = "force-static"
