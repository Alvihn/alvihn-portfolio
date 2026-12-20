import Link from "next/link"
import type { Project } from "@/data/projects"

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link href={`/work/${project.slug}`} className="project-card group">
      <div className="project-card__top">
        <span className="mono">{project.code}</span>
        <span className="project-card__status">{project.status}</span>
      </div>

      <div className="project-card__body">
        <p className="eyebrow">{project.eyebrow}</p>
        <h3>{project.title}</h3>
        <p className="project-card__description">{project.description}</p>
        {project.context && <p className="project-card__context">{project.context}</p>}
      </div>

      <div className="project-card__flow">
        {project.flow.slice(0, 5).map((node, index) => (
          <span key={node}>
            {node}
            {index < Math.min(project.flow.length, 5) - 1 && <i>→</i>}
          </span>
        ))}
      </div>

      <div className="project-card__footer">
        <span>{project.role}</span>
        <strong>Read the case study ↗</strong>
      </div>
    </Link>
  )
}
