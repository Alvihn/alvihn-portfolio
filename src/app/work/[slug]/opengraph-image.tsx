import { getProject, projects } from "@/data/projects"
import { ogSize, renderOgCard } from "../../og-card"

// Static export cannot use generateImageMetadata, so the alt text is shared
export const alt = "Alvin Tamale — case study"
export const size = ogSize
export const contentType = "image/png"

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = getProject(slug)

  return renderOgCard({
    eyebrow: project ? `Case study ${project.code} · ${project.eyebrow}` : "Case study",
    title: project?.title ?? "Selected system",
    subtitle: project?.description ?? "",
    footer: project?.status ?? "Selected systems",
  })
}

export const dynamic = "force-static"
