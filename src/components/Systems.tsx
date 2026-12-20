import { projects } from "@/data/projects"
import { ProjectCard } from "./ProjectCard"
import { SectionLabel } from "./SectionLabel"
import { Pour } from "./Pour"

export function Systems() {
  return (
    <section id="work" className="section systems-section">
      <SectionLabel index="02" status="3 SYSTEMS">SELECTED WORK</SectionLabel>
      <div className="section-heading systems-heading">
        <div>
          <p className="eyebrow">ACROSS DOMAINS</p>
          <h2><Pour>Different problems.<br /><em>Same engineering mindset.</em></Pour></h2>
        </div>
        <p>
          <Pour start={0.3} step={0.006}>Organizational knowledge, agricultural finance, digital lending: systems from my
          work. Each one started the same way: understand the workflow, model the system, then decide what to build.</Pour>
        </p>
      </div>

      <div className="project-grid">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </section>
  )
}
