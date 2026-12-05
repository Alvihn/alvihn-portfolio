"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { projects } from "@/data/projects"
import { SectionLabel } from "./SectionLabel"
import { Pour } from "./Pour"

type Selection = { kind: "tool" | "system"; id: string } | null

// Tools sit in layers; links to systems are derived from each project's technologies.
// `m` is the narrow-screen position: rows zig-zag so labels don't collide.
const tools = [
  { name: "Next.js", layer: "INTERFACE", x: 18, y: 13, m: [20, 10], role: "The interface layer for the knowledge engine — where people meet the system and act on what it surfaces." },
  { name: "Angular", layer: "INTERFACE", x: 70, y: 13, m: [76, 10], role: "Structured front-ends for operational workflows — the screens lenders, banks and cooperatives work in." },
  { name: "AI / RAG", layer: "INTELLIGENCE", x: 9, y: 35, m: [20, 27], role: "Retrieval and generation over organizational knowledge — turning documents into evidence and answers." },
  { name: "Python", layer: "INTELLIGENCE", x: 32, y: 35, m: [38, 40], role: "What I reach for when a system has to think: data processing, AI pipelines and automation." },
  { name: "FastAPI", layer: "SERVICES", x: 60, y: 35, m: [62, 27], role: "Lean Python services that expose scoring and decision logic as APIs." },
  { name: "Spring Boot", layer: "SERVICES", x: 85, y: 35, m: [78, 40], role: "Structured, transactional services where money and workflows have to stay correct." },
  { name: "RabbitMQ", layer: "MESSAGING", x: 32, y: 87, m: [22, 84], role: "Asynchronous workflows — decoupling services so slow work never blocks the user." },
  { name: "Redis", layer: "DATA", x: 52, y: 87, m: [50, 92], role: "Caching and fast state, so decisions don’t wait on slow lookups." },
  { name: "PostgreSQL", layer: "DATA", x: 72, y: 87, m: [77, 84], role: "The system of record: transactions, ledgers and the state everything else depends on." },
]

function useNarrow() {
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const query = window.matchMedia("(max-width: 640px)")
    const update = () => setNarrow(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  return narrow
}

const systemPositions: Record<string, { x: number; y: number }> = {
  "knowledge-engine": { x: 18, y: 61 },
  "micro-lending": { x: 50, y: 61 },
  "agri-finance": { x: 82, y: 61 },
}

const layers = [
  { label: "INTERFACE", y: 13 },
  { label: "LOGIC", y: 35 },
  { label: "SYSTEMS", y: 61 },
  { label: "DATA", y: 87 },
]

const links = tools.flatMap((tool) =>
  projects
    .filter((project) => project.technologies.includes(tool.name))
    .map((project) => ({ tool: tool.name, system: project.slug })),
)

export function Constellation() {
  const [pinned, setPinned] = useState<Selection>(null)
  const [preview, setPreview] = useState<Selection>(null)
  const active = preview ?? pinned
  const narrow = useNarrow()
  const place = (tool: (typeof tools)[number]) => (narrow ? { x: tool.m[0], y: tool.m[1] } : tool)

  const isLinkActive = (link: (typeof links)[number]) =>
    !!active && (active.kind === "tool" ? link.tool === active.id : link.system === active.id)
  const isToolActive = (name: string) =>
    !!active && (active.kind === "tool" ? active.id === name : links.some((l) => l.tool === name && l.system === active.id))
  const isSystemActive = (slug: string) =>
    !!active && (active.kind === "system" ? active.id === slug : links.some((l) => l.system === slug && l.tool === active.id))

  const toggle = (selection: NonNullable<Selection>) =>
    setPinned((current) => (current?.kind === selection.kind && current.id === selection.id ? null : selection))

  const activeTool = active?.kind === "tool" ? tools.find((tool) => tool.name === active.id) : undefined
  const activeSystem = active?.kind === "system" ? projects.find((project) => project.slug === active.id) : undefined

  return (
    <section id="toolbox" className="section constellation-section">
      <SectionLabel index="04" status="INTERACTIVE">TOOLBOX · SYSTEM MAP</SectionLabel>
      <div className="section-heading">
        <div>
          <p className="eyebrow">THE TOOLBOX</p>
          <h2><Pour>Technologies are tools.<br /><em>Systems are the craft.</em></Pour></h2>
        </div>
        <p><Pour start={0.95} step={0.018}>The stack changes. The thinking doesn’t. Every tool here is wired to the systems it actually runs in.</Pour></p>
      </div>

      <div className="toolbox-filters" role="group" aria-label="Filter by system">
        <button
          type="button"
          className="toolbox-filter"
          aria-pressed={!pinned}
          onClick={() => setPinned(null)}
        >
          ALL SYSTEMS
        </button>
        {projects.map((project) => (
          <button
            type="button"
            key={project.slug}
            className="toolbox-filter"
            aria-pressed={pinned?.kind === "system" && pinned.id === project.slug}
            onClick={() => toggle({ kind: "system", id: project.slug })}
          >
            {project.title}
          </button>
        ))}
      </div>

      <div className={`toolbox ${active ? "toolbox--focused" : ""}`}>
        <div className="constellation" onMouseLeave={() => setPreview(null)}>
          <div className="constellation-grid" aria-hidden="true" />

          {layers.map((layer) => (
            <span key={layer.label} className="toolbox-layer mono" style={{ top: `${layer.y}%` }} aria-hidden="true">
              {layer.label}
            </span>
          ))}

          {/* Nodes live in their own stage, clear of the layer-label gutter */}
          <div className="toolbox-stage">
          <svg className="toolbox-links" aria-hidden="true">
            {links.map((link) => {
              const tool = place(tools.find((item) => item.name === link.tool)!)
              const system = systemPositions[link.system]
              const on = isLinkActive(link)
              return (
                <g key={`${link.tool}-${link.system}`} className={`toolbox-link ${on ? "is-active" : ""}`}>
                  <line x1={`${tool.x}%`} y1={`${tool.y}%`} x2={`${system.x}%`} y2={`${system.y}%`} />
                  {on && (
                    <line
                      className="toolbox-link__current"
                      x1={`${tool.x}%`}
                      y1={`${tool.y}%`}
                      x2={`${system.x}%`}
                      y2={`${system.y}%`}
                    />
                  )}
                </g>
              )
            })}
          </svg>

          {tools.map((tool) => (
            <button
              type="button"
              key={tool.name}
              className={`tech-node ${isToolActive(tool.name) ? "is-active" : ""}`}
              style={{ left: `${place(tool).x}%`, top: `${place(tool).y}%` }}
              aria-pressed={pinned?.kind === "tool" && pinned.id === tool.name}
              onMouseEnter={() => setPreview({ kind: "tool", id: tool.name })}
              onFocus={() => setPreview({ kind: "tool", id: tool.name })}
              onBlur={() => setPreview(null)}
              onClick={() => toggle({ kind: "tool", id: tool.name })}
            >
              <span className="tech-node__dot" />
              <span className="tech-node__name">{tool.name}</span>
            </button>
          ))}

          {projects.map((project) => {
            const position = systemPositions[project.slug]
            if (!position) return null
            return (
              <button
                type="button"
                key={project.slug}
                className={`system-hub ${isSystemActive(project.slug) ? "is-active" : ""}`}
                style={{ left: `${position.x}%`, top: `${position.y}%` }}
                aria-pressed={pinned?.kind === "system" && pinned.id === project.slug}
                onMouseEnter={() => setPreview({ kind: "system", id: project.slug })}
                onFocus={() => setPreview({ kind: "system", id: project.slug })}
                onBlur={() => setPreview(null)}
                onClick={() => toggle({ kind: "system", id: project.slug })}
              >
                <small className="mono">{project.code}</small>
                <strong>{project.title}</strong>
              </button>
            )
          })}
          </div>
        </div>

        <aside className="toolbox-panel" aria-live="polite">
          {activeTool ? (
            <>
              <p className="eyebrow">{activeTool.layer} LAYER</p>
              <h3>{activeTool.name}</h3>
              <p className="toolbox-panel__text">{activeTool.role}</p>
              <p className="toolbox-panel__label mono">RUNS IN</p>
              <ul className="toolbox-panel__list">
                {links
                  .filter((link) => link.tool === activeTool.name)
                  .map((link) => {
                    const project = projects.find((item) => item.slug === link.system)!
                    return (
                      <li key={project.slug}>
                        <Link href={`/work/${project.slug}`}>
                          <span>{project.title}</span>
                          <small>{project.eyebrow} ↗</small>
                        </Link>
                      </li>
                    )
                  })}
              </ul>
            </>
          ) : activeSystem ? (
            <>
              <p className="eyebrow">{activeSystem.eyebrow.toUpperCase()}</p>
              <h3>{activeSystem.title}</h3>
              <p className="toolbox-panel__text">{activeSystem.description}</p>
              <p className="toolbox-panel__label mono">STACK</p>
              <div className="tag-list">
                {activeSystem.technologies.map((item) => <span key={item}>{item}</span>)}
              </div>
              <Link href={`/work/${activeSystem.slug}`} className="toolbox-panel__cta">Open the system ↗</Link>
            </>
          ) : (
            <>
              <p className="eyebrow">SYSTEM MAP</p>
              <h3>{tools.length} tools.<br />{projects.length} systems.</h3>
              <p className="toolbox-panel__text">
                Hover or tap a tool to see where it runs. Pick a system to see the stack behind it.
              </p>
              <dl className="toolbox-panel__stats">
                <div><dt className="mono">CONNECTIONS</dt><dd>{links.length}</dd></div>
                <div><dt className="mono">LAYERS</dt><dd>{layers.length}</dd></div>
              </dl>
            </>
          )}
        </aside>
      </div>
    </section>
  )
}
