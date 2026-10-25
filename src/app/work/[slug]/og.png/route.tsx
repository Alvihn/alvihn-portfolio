import { getProject, projects } from "@/data/projects"
import { renderOgCard } from "../../../og-card"

export const dynamic = "force-static"

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = getProject(slug)

  return renderOgCard({
    eyebrow: project ? `Case study ${project.code} · ${project.eyebrow}` : "Case study",
    title: project?.title ?? "Selected system",
    subtitle: project?.description ?? "",
    footer: project?.status ?? "Selected systems",
  })
}
