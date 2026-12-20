import type { MetadataRoute } from "next"
import { hostedLabs } from "@/data/labs"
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
    ...hostedLabs.map(({ slug }) => ({
      url: `${siteUrl}/lab/${slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ]
}

export const dynamic = "force-static"
