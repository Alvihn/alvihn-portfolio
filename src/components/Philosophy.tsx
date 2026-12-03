import { SectionLabel } from "./SectionLabel"
import { Pour } from "./Pour"

const steps = [
  ["01", "PROBLEM", "What are we actually solving? Start with the real constraint, not the framework."],
  ["02", "UNDERSTAND", "Who touches the system? Map the people, information, incentives and failure points."],
  ["03", "MODEL", "How does information move? Draw the workflow as explicit boundaries."],
  ["04", "DESIGN", "Where should responsibility live? Choose architecture for scale, change and reliability."],
  ["05", "BUILD", "Ship the smallest useful system — one that can evolve."],
  ["06", "ITERATE", "Measure what happened. Learn. Improve the system."],
]

export function Philosophy() {
  return (
    <section id="approach" className="section philosophy-section">
      <SectionLabel index="05" status="6 STEPS">PHILOSOPHY</SectionLabel>
      <div className="section-heading">
        <div>
          <p className="eyebrow">ENGINEERING PHILOSOPHY</p>
          <h2><Pour>Think in systems.<br /><em>Build in layers.</em></Pour></h2>
        </div>
        <p><Pour start={0.95} step={0.018}>Start with the problem. Understand the context. Model the system. Then build.</Pour></p>
      </div>

      <div className="philosophy-track">
        {steps.map(([number, title, text]) => (
          <article className="philosophy-step" key={number}>
            <span className="mono">{number}</span>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
