import Link from "next/link"
import { SectionLabel } from "./SectionLabel"
import { Pour } from "./Pour"

const stages = [
  { title: "AI AGENTS", text: "Software that can reason over context and take the next step.", status: "EXPLORING" },
  { title: "AUTOMATION", text: "Workflows that run themselves, with people where judgement matters.", project: ["AGRI-FINANCE", "/work/agri-finance"] },
  { title: "OPERATIONAL INTELLIGENCE", text: "Turning what an organization knows into what it does.", project: ["KNOWLEDGE ENGINE", "/work/knowledge-engine"] },
  { title: "DECISION SYSTEMS", text: "Consistent, explainable decisions — made at scale.", project: ["MICRO-LENDING", "/work/micro-lending"] },
  { title: "INTELLIGENT INFRASTRUCTURE", text: "Systems that learn from what happened and improve themselves.", status: "NEXT" },
]

export function Direction() {
  return (
    <section id="direction" className="section direction-section">
      <SectionLabel index="07" status="IN PROGRESS">DIRECTION</SectionLabel>
      <div className="direction-shell">
        <div className="direction-intro">
          <p className="eyebrow">CURRENT DIRECTION</p>
          <h2><Pour>What I’m building<br /><em>toward.</em></Pour></h2>
          <p>
            <Pour start={0.95} step={0.018}>The layer between software and operations: systems that don’t just store
            information, but understand it, act on it and help people make better decisions.</Pour>
          </p>
        </div>

        <ol className="direction-path">
          {stages.map((stage, index) => (
            <li className="direction-stage" key={stage.title}>
              <span className="direction-stage__node mono">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3>{stage.title}</h3>
                <p>{stage.text}</p>
              </div>
              {stage.project ? (
                <Link href={stage.project[1]} className="direction-stage__tag mono">
                  {stage.project[0]} ↗
                </Link>
              ) : (
                <span className="direction-stage__tag direction-stage__tag--status mono">{stage.status}</span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
