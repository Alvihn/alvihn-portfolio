import type { Metadata } from "next"
import type { ReactNode } from "react"
import { notFound } from "next/navigation"
import Link from "next/link"
import { getLab, hostedLabs } from "@/data/labs"
import { AutopilotDemo } from "@/components/demos/AutopilotDemo"
import { HybridBotDemo } from "@/components/demos/HybridBotDemo"
import { JurisChronicleDemo } from "@/components/demos/JurisChronicleDemo"
import { SmsParserDemo } from "@/components/demos/SmsParserDemo"
import { SsentoDemo } from "@/components/demos/SsentoDemo"

const DEMOS: Record<string, () => ReactNode> = {
  "jurischronicle-ai": () => <JurisChronicleDemo />,
  "sms-money-parser": () => <SmsParserDemo />,
  ssento: () => <SsentoDemo />,
  hybridbot: () => <HybridBotDemo />,
  "linkedin-autopilot": () => <AutopilotDemo />,
}

export function generateStaticParams() {
  return hostedLabs.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const lab = getLab(slug)
  if (!lab) return {}
  const title = `${lab.title} — Live demo`
  return {
    title,
    description: lab.description,
    alternates: { canonical: `/lab/${slug}` },
    openGraph: { type: "article", url: `/lab/${slug}`, title, description: lab.description },
  }
}

export default async function LabDemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const lab = getLab(slug)
  const demo = DEMOS[slug]
  if (!lab || !demo) notFound()
  const at = hostedLabs.findIndex((l) => l.slug === slug)
  const next = hostedLabs[(at + 1) % hostedLabs.length]

  return (
    <main className="case-study lab-demo">
      <section className="case-hero lab-demo__hero">
        <Link href="/#lab" className="back-link">← Back to the lab</Link>
        <p className="eyebrow">{lab.code} · {lab.eyebrow} · LIVE DEMO</p>
        <h1>{lab.title}</h1>
        <p className="case-lead">{lab.description}</p>
        {lab.demoNote && (
          <div className="lab-demo__note">
            <p><small className="mono">RUNS HERE</small>{lab.demoNote.runs}</p>
            <p><small className="mono">LEFT OUT</small>{lab.demoNote.leftOut}</p>
          </div>
        )}
        <div className="case-meta">
          <span><small>STACK</small>{lab.stack.join(" · ")}</span>
          <span>
            <small>CODE</small>
            {lab.source ? <a href={lab.source} target="_blank" rel="noreferrer">View on GitHub ↗</a> : "Private repository"}
          </span>
        </div>
      </section>

      <section className="case-section lab-demo__stage">{demo()}</section>

      <nav className="case-next" aria-label="More demos">
        <div className="case-next__pair">
          <Link href={`/lab/${next.slug}`} className="case-next__link case-next__link--next">
            <small>NEXT DEMO · {next.code} →</small>
            <strong>{next.title}</strong>
            <span>{next.eyebrow}</span>
          </Link>
        </div>
        <Link href="/#lab" className="case-next__all">All lab builds ↗</Link>
      </nav>
    </main>
  )
}
