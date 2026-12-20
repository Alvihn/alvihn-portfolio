import Link from "next/link"
import { site } from "@/data/site"
import { SectionLabel } from "./SectionLabel"
import { Pour } from "./Pour"

// For potential clients: what I can build, with proof for each, and how to start.
// Every offer points at work already on this page; nothing here claims more than the CV does.
const offers = [
  {
    title: "Banking and fintech workflows",
    text: "Loan and credit decision flows, core banking integrations, complaint handling and regulatory reporting, built for regulated institutions.",
    proof: [
      ["Credit decisions demo", "https://alvihn.github.io/credit-decision-lab/"],
      ["Micro-lending case study", "/work/micro-lending"],
    ],
  },
  {
    title: "AI assistants over your documents",
    text: "Answers grounded in your own documents, with sources. Can run on locally hosted models so sensitive data stays in-house.",
    proof: [
      ["Evidence Finder demo", "https://alvihn.github.io/evidence-finder/"],
      ["JurisChronicle demo", "/lab/jurischronicle-ai"],
    ],
  },
  {
    title: "Secure web apps and APIs",
    text: "Spring Boot, FastAPI or Next.js back ends and Angular or React front ends, with single sign-on (Entra ID, Keycloak, Auth0) and role-based access.",
    proof: [["Agri-finance case study", "/work/agri-finance"]],
  },
]

const enquiry = [
  "Hi Alvin,",
  "",
  "What I'm building:",
  "Who will use it:",
  "Timeline:",
  "Budget range:",
  "",
].join("\n")

export function Services() {
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent("Project enquiry")}&body=${encodeURIComponent(enquiry)}`
  return (
    <section id="services" className="section services-section">
      <SectionLabel index="05" status="OPEN TO PROJECTS">SERVICES</SectionLabel>
      <div className="section-heading">
        <div>
          <p className="eyebrow">FOR CLIENTS</p>
          <h2><Pour>What I can<br /><em>build for you.</em></Pour></h2>
        </div>
        <p>
          <Pour start={0.3} step={0.006}>Three kinds of work I do every day, each with something on this page you can
          open and check.</Pour>
        </p>
      </div>

      <div className="services-grid">
        {offers.map((offer) => (
          <article className="service" key={offer.title}>
            <h3>{offer.title}</h3>
            <p>{offer.text}</p>
            <p className="service__proof mono">
              SEE IT:{" "}
              {offer.proof.map(([label, href], index) => (
                <span key={href}>
                  {index > 0 && " · "}
                  {href.startsWith("/")
                    ? <Link href={href}>{label}</Link>
                    : <a href={href} target="_blank" rel="noreferrer">{label} ↗</a>}
                </span>
              ))}
            </p>
          </article>
        ))}
      </div>

      <div className="services-terms">
        <dl>
          <div>
            <dt className="mono">BASED IN</dt>
            <dd>{site.timezone}, working remotely</dd>
          </div>
          {site.replyTime && (
            <div>
              <dt className="mono">REPLIES</dt>
              <dd>{site.replyTime}</dd>
            </div>
          )}
          <div>
            <dt className="mono">TO START</dt>
            <dd>Send a few lines on what you need. I’ll reply with questions or a short plan.</dd>
          </div>
        </dl>
        <a href={mailto} className="hero-button hero-button--primary">Start a project enquiry</a>
      </div>
    </section>
  )
}
