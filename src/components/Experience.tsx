"use client"

import { useEffect, useRef, useState } from "react"
import { EvolutionGlyph } from "./EvolutionGlyphs"
import { SectionLabel } from "./SectionLabel"
import { Pour } from "./Pour"
import { motionOff } from "@/lib/motion"
import { education, roles } from "@/data/experience"
import { site } from "@/data/site"

const timeline = [
  ["FOUNDATION", "IT & infrastructure", "Learned how technology actually works: hardware, networks, troubleshooting and the people who depend on it."],
  ["SOFTWARE", "Application engineering", "Moved from fixing systems to building them — programming and full-stack products."],
  ["ENGINEERING", "Distributed systems", "APIs, microservices, authentication, caching and the contracts between services."],
  ["SYSTEM DESIGN", "Fintech + agritech", "Stopped building isolated features. Started modelling entire operational workflows."],
  ["INTELLIGENT SYSTEMS", "AI + automation", "Now: systems that turn information into decisions, automation and action — with measurable value."],
]

export function Experience() {
  const listRef = useRef<HTMLDivElement>(null)
  // Driven by pointer events rather than CSS :hover, because touch-capable laptops
  // report (hover: none) even when a mouse is in use.
  const [active, setActive] = useState<number | null>(null)

  // Each stage's drawing traces itself once, the first time it scrolls into view.
  // Kept in state (not classList) so React's className updates don't wipe it.
  // `animated` only turns on here, so without JS everything is simply shown.
  const [animated, setAnimated] = useState(false)
  const [visible, setVisible] = useState<ReadonlySet<number>>(new Set())

  useEffect(() => {
    const list = listRef.current
    if (!list || !("IntersectionObserver" in window)) return
    const items = Array.from(list.querySelectorAll<HTMLElement>(".timeline-item"))

    setAnimated(true)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const index = items.indexOf(entry.target as HTMLElement)
          setVisible((current) => new Set(current).add(index))
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.45 },
    )
    items.forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  return (
    <section id="experience" className="section experience-section">
      <SectionLabel index="03" status={`${roles.length} ROLES`}>EXPERIENCE</SectionLabel>
      <div className="section-heading">
        <div>
          <p className="eyebrow">EXPERIENCE</p>
          <h2><Pour>Where I’ve built<br /><em>and what I did.</em></Pour></h2>
        </div>
        <p>
          <Pour start={0.3} step={0.006}>Banking, lending and agricultural-finance software in production, plus the
          infrastructure years that taught me how systems fail.</Pour>
        </p>
      </div>

      <ol className="roles">
        {roles.map((role) => (
          <li className="role" key={`${role.org}-${role.dates}`}>
            <div className="role__meta mono">
              <span>{role.dates}</span>
              <span>{role.place}</span>
            </div>
            <div className="role__body">
              <h3>{role.title}</h3>
              <p className="role__org">{role.org}</p>
              {role.summary && <p className="role__summary">{role.summary}</p>}
              {role.groups.map((group) => (
                <div className="role__group" key={group.name}>
                  <h4>
                    {group.name}
                    {group.stack && <span className="mono">{group.stack}</span>}
                  </h4>
                  <ul>
                    {group.points.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </li>
        ))}
        <li className="role role--education">
          <div className="role__meta mono">
            <span>{education.year}</span>
            <span>EDUCATION</span>
          </div>
          <div className="role__body">
            <h3>{education.degree}</h3>
            <p className="role__org">{education.school}</p>
            <p className="role__summary">{education.detail}</p>
          </div>
        </li>
      </ol>
      <p className="roles__cv">
        <a href={site.cv} download="Alvin_Tamale_CV.pdf">Download the full CV (PDF) ↓</a>
      </p>

      <SectionIntro />
      <div
        className={`timeline${animated ? " is-animated" : ""}${active === null ? "" : " has-active"}`}
        ref={listRef}
      >
        {timeline.map(([stage, title, text], index) => (
          <TimelineItem
            key={stage}
            index={index}
            stage={stage}
            title={title}
            text={text}
            active={active === index}
            visible={visible.has(index)}
            onActivate={() => setActive(index)}
            onDeactivate={() => setActive((current) => (current === index ? null : current))}
          />
        ))}
      </div>
    </section>
  )
}

type TimelineItemProps = {
  index: number
  stage: string
  title: string
  text: string
  active: boolean
  visible: boolean
  onActivate: () => void
  onDeactivate: () => void
}

function TimelineItem({ index, stage, title, text, active, visible, onActivate, onDeactivate }: TimelineItemProps) {
  const number = `0${index + 1}`
  const [shown, setShown] = useState(number)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearInterval(timer.current), [])

  // Briefly ticks through digits before settling, like the hero's startup sequence.
  function boot() {
    if (motionOff()) return
    window.clearInterval(timer.current)
    let ticks = 0
    timer.current = window.setInterval(() => {
      ticks += 1
      if (ticks >= 9) {
        window.clearInterval(timer.current)
        setShown(number)
        return
      }
      setShown(`0${Math.floor(Math.random() * 10)}`)
    }, 95)
  }

  return (
    <article
      className={`timeline-item${visible ? " is-visible" : ""}${active ? " is-active" : ""}`}
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return
        onActivate()
        boot()
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") onDeactivate()
      }}
      onClick={() => {
        // Touch has no hover: a tap activates the stage instead.
        if (active) return
        onActivate()
        boot()
      }}
      // Keyboard: tabbing onto a stage activates it, like hovering
      tabIndex={0}
      onFocus={() => {
        onActivate()
        boot()
      }}
      onBlur={onDeactivate}
    >
      <div className="timeline-index" aria-hidden="true">
        <FlameRing id={`evo-ring-${index}`} active={active} />
        {shown}
      </div>
      <div className="timeline-line" />
      <div className="timeline-copy">
        <p className="eyebrow">{stage}</p>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      <EvolutionGlyph index={index} />
    </article>
  )
}

// Ring that sweeps around the stage number with a bright flame head, then keeps
// burning gently: a small animated noise displacement makes its edge waver.
// The filter and its animation only exist while the stage is active.
function FlameRing({ id, active }: { id: string; active: boolean }) {
  return (
    <svg className="timeline-index__ring" viewBox="0 0 32 32">
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7fa6ff" />
          <stop offset=".55" stopColor="#a57bff" />
          <stop offset="1" stopColor="#efe4ff" />
        </linearGradient>
        {active && (
          <filter id={`${id}-f`} x="-40%" y="-40%" width="180%" height="180%">
            <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="3" result="noise">
              <animate attributeName="baseFrequency" dur="2.6s" values=".55;.85;.6;.75;.55" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        )}
      </defs>
      {/* glow (CSS filter) and waver (SVG filter) sit on separate groups: a CSS filter would override the attribute */}
      <g className="timeline-index__flame">
        <g filter={active ? `url(#${id}-f)` : undefined}>
          <circle className="timeline-index__arc" cx="16" cy="16" r="15.5" pathLength={1} stroke={`url(#${id}-g)`} />
          <circle className="timeline-index__head" cx="16" cy="16" r="15.5" pathLength={1} />
        </g>
      </g>
    </svg>
  )
}

function SectionIntro() {
  return (
    <div className="section-heading evolution-heading">
      <div>
        <p className="eyebrow">HOW I GOT HERE</p>
        <h2><Pour>From fixing machines<br /><em>to designing systems.</em></Pour></h2>
      </div>
      <p>
        <Pour start={0.3} step={0.006}>First the machine. Then the application. Then the architecture.
        Now the intelligence around the system.</Pour>
      </p>
    </div>
  )
}
