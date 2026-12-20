import type { Metadata } from "next"
import { notFound } from "next/navigation"
import Link from "next/link"
import { getProject, projects } from "@/data/projects"
import { site } from "@/data/site"

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}

  const title = `${project.title} — ${project.eyebrow}`
  const image = { url: `/work/${slug}/og.png`, width: 1200, height: 630, alt: title }
  return {
    title,
    description: project.description,
    alternates: { canonical: `/work/${slug}` },
    openGraph: { type: "article", url: `/work/${slug}`, title, description: project.description, images: [image] },
    twitter: { card: "summary_large_image", title, description: project.description, images: [image.url] },
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()
  // Neighbours wrap around, so every case study has a previous and a next system
  const at = projects.indexOf(project)
  const prev = projects[(at - 1 + projects.length) % projects.length]
  const next = projects[(at + 1) % projects.length]

  return (
    <main className="case-study">
      <section className="case-hero">
        <Link href="/#work" className="back-link">← Back to systems</Link>
        <p className="eyebrow">{project.eyebrow}</p>
        <h1>{project.title}</h1>
        <p className="case-lead">{project.description}</p>
        {project.context && <p className="case-context">{project.context}</p>}
        <div className="case-meta">
          <span><small>ROLE</small>{project.role}</span>
          <span><small>STATUS</small>{project.status}</span>
        </div>
      </section>

      <section className="case-section">
        <div className="case-label">THE SYSTEM</div>
        <div className="case-flow">
          {project.flow.map((node, index) => (
            <div className="case-flow__node" key={node}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{node}</strong>
              {index < project.flow.length - 1 && <i>→</i>}
            </div>
          ))}
        </div>
      </section>

      <section className="case-grid">
        <article>
          <p className="eyebrow">01 / PROBLEM</p>
          <h2>What had to be solved?</h2>
          <p>{project.problem}</p>
        </article>
        <article>
          <p className="eyebrow">02 / APPROACH</p>
          <h2>How I modelled it</h2>
          <p>{project.approach}</p>
        </article>
      </section>

      {(project.contributions?.length || project.results?.length) ? (
        <section className="case-grid">
          {project.contributions?.length ? (
            <article>
              <p className="eyebrow">MY PART</p>
              <h2>What I did</h2>
              <ul className="case-list">{project.contributions.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          ) : null}
          {project.results?.length ? (
            <article>
              <p className="eyebrow">RESULTS</p>
              <h2>What changed</h2>
              <ul className="case-list">{project.results.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          ) : null}
        </section>
      ) : null}

      <section className="case-section architecture-section">
        <div className="case-label">ARCHITECTURE</div>
        <div className="architecture-stack" role="list" aria-label="System layers, top to bottom">
          {project.architecture.map((layer, index) => (
            <div key={layer} className="architecture-layer" role="listitem">
              <span>0{index + 1}</span>
              <strong>{layer}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="case-grid">
        <article>
          <p className="eyebrow">TECHNOLOGY</p>
          <div className="tag-list">{project.technologies.map((item) => <span key={item}>{item}</span>)}</div>
        </article>
        <article>
          <p className="eyebrow">OUTCOME</p>
          <h2>Why it matters</h2>
          <p>{project.outcome}</p>
        </article>
      </section>

      <section className="case-cta">
        <p className="eyebrow">NEED SOMETHING LIKE THIS?</p>
        <h2>Let’s talk about your system.</h2>
        <div className="case-cta__links">
          <a href={`mailto:${site.email}?subject=${encodeURIComponent(`About ${project.title.toLowerCase()}`)}`} className="hero-button hero-button--primary">Email me</a>
          <a href={site.cv} download="Alvin_Tamale_CV.pdf" className="hero-button">Download CV</a>
          <Link href="/#lab" className="hero-button">Try the live demos</Link>
        </div>
      </section>

      <nav className="case-next" aria-label="More systems">
        <div className="case-next__pair">
          <Link href={`/work/${prev.slug}`} className="case-next__link" rel="prev">
            <small>← PREVIOUS SYSTEM · {prev.code}</small>
            <strong>{prev.title}</strong>
            <span>{prev.eyebrow}</span>
          </Link>
          <Link href={`/work/${next.slug}`} className="case-next__link case-next__link--next" rel="next">
            <small>NEXT SYSTEM · {next.code} →</small>
            <strong>{next.title}</strong>
            <span>{next.eyebrow}</span>
          </Link>
        </div>
        <Link href="/#work" className="case-next__all">View all systems ↗</Link>
      </nav>
    </main>
  )
}
