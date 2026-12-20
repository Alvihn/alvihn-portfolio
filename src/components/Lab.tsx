import Link from "next/link"
import { labs } from "@/data/labs"
import { SectionLabel } from "./SectionLabel"
import { Pour } from "./Pour"

// Open lab: smaller builds of the same patterns as the client systems above, each with a live demo.
// Public builds link to their source; private ones never do.
export function Lab() {
  const liveCount = labs.filter((lab) => lab.demo).length
  return (
    <section id="lab" className="section lab-section">
      <SectionLabel index="03" status={liveCount === labs.length ? `${labs.length} LIVE DEMOS` : `${labs.length} BUILDS · ${liveCount} LIVE`}>OPEN LAB</SectionLabel>
      <div className="section-heading">
        <div>
          <p className="eyebrow">BUILDS YOU CAN TRY</p>
          <h2><Pour>Don’t take my word for it.<br /><em>Try it.</em></Pour></h2>
        </div>
        <p>
          <Pour start={0.95} step={0.018}>The systems above belong to the companies I built them for. These are my own
          builds of the same patterns, most of them open source: made-up data, real logic, running in your browser.</Pour>
        </p>
      </div>

      <div className="lab-grid">
        {labs.map((lab) => (
          <article key={lab.code} className="lab-card">
            <div className="lab-card__top mono">
              <span>{lab.code}</span>
              {lab.demo
                ? <span className="lab-card__live"><i aria-hidden="true" />LIVE</span>
                : <span className="lab-card__open">OPEN SOURCE</span>}
            </div>

            <div className="lab-card__body">
              <p className="eyebrow">{lab.eyebrow}</p>
              <h3>{lab.title}</h3>
              <p className="lab-card__description">{lab.description}</p>
              <ul className="lab-card__shows" aria-label="What it shows">
                {lab.shows.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>

            <div className="project-card__flow" aria-hidden="true">
              {lab.flow.map((node, index) => (
                <span key={node}>
                  {node}
                  {index < lab.flow.length - 1 && <i>→</i>}
                </span>
              ))}
            </div>

            <div className="lab-card__footer">
              <span className="mono">{lab.stack.join(" · ")}</span>
              <span className="lab-card__links">
                {lab.source
                  ? <a href={lab.source} target="_blank" rel="noreferrer" aria-label={`${lab.title} source code on GitHub`}>Source ↗</a>
                  : <span className="lab-card__private mono">PRIVATE REPO</span>}
                {lab.demo && (lab.demo.startsWith("/")
                  ? <Link href={lab.demo} className="lab-card__demo" aria-label={`Open the ${lab.title} live demo`}>Open demo →</Link>
                  : <a href={lab.demo} target="_blank" rel="noreferrer" className="lab-card__demo" aria-label={`Open the ${lab.title} live demo`}>Open demo ↗</a>)}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
