import { site } from "@/data/site"
import { ContactOrbit } from "./ContactOrbit"
import { SectionLabel } from "./SectionLabel"
import { Pour } from "./Pour"

export function Contact() {
  return (
    <section id="contact" className="contact-section">
      <SectionLabel index="08" status="AVAILABLE NOW">CONTACT</SectionLabel>
      <p className="eyebrow">NEXT SYSTEM</p>
      <h2><Pour>HAVE A PROBLEM<br /><em>WORTH BUILDING?</em></Pour></h2>
      <div className="contact-body">
        <div className="contact-main">
          <p className="contact-copy">
            <Pour start={0.95} step={0.018}>A difficult problem, an unfinished idea, or a system that needs rethinking?
            Let’s build it.</Pour>
          </p>
          <p className="contact-available mono">
            <span className="hero-available__dot" aria-hidden="true" />
            {site.availability}
          </p>
          <div className="contact-links">
            <a href="mailto:tamalealvin001@gmail.com">Email ↗</a>
            <a href="https://github.com/Alvihn" target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/alvin-tamale-740652211" target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </div>
          <p className="contact-cv">
            In case you still want to look at my CV:
            <a href={site.cv} download="Alvin_Tamale_CV.pdf">Download CV (PDF) ↓</a>
          </p>
        </div>
        <ContactOrbit />
      </div>
      <span className="contact-sentinel" aria-hidden="true" />
    </section>
  )
}
