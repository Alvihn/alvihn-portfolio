import { site } from "@/data/site"
import { ContactOrbit } from "./ContactOrbit"
import { SectionLabel } from "./SectionLabel"
import { Pour } from "./Pour"

export function Contact() {
  return (
    <section id="contact" className="contact-section">
      <SectionLabel index="07" status="AVAILABLE NOW">CONTACT</SectionLabel>
      <p className="eyebrow">NEXT SYSTEM</p>
      <h2><Pour>HAVE A PROBLEM<br /><em>WORTH BUILDING?</em></Pour></h2>
      <div className="contact-body">
        <div className="contact-main">
          <p className="contact-copy">
            <Pour start={0.3} step={0.006}>A difficult problem, an unfinished idea, or a system that needs rethinking?
            Let’s build it.</Pour>
          </p>
          <div className="contact-links">
            <a href={`mailto:${site.email}`}>{site.email} ↗</a>
            <a href={site.github} target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </div>
          <p className="contact-cv">
            Hiring? My CV has the full detail.
            <a href={site.cv} download="Alvin_Tamale_CV.pdf">Download CV (PDF) ↓</a>
          </p>
        </div>
        <ContactOrbit />
      </div>
      <span className="contact-sentinel" aria-hidden="true" />
    </section>
  )
}
