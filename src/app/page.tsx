import { Constellation } from "@/components/Constellation"
import { Contact } from "@/components/Contact"
import { Direction } from "@/components/Direction"
import { Experience } from "@/components/Experience"
import { Hero } from "@/components/Hero"
import { Lab } from "@/components/Lab"
import { Philosophy } from "@/components/Philosophy"
import { SectionLabel } from "@/components/SectionLabel"
import { Pour } from "@/components/Pour"
import { SectionReveal } from "@/components/SectionReveal"
import { SiteNav } from "@/components/SiteNav"
import { Systems } from "@/components/Systems"
import { site, siteUrl } from "@/data/site"

// Person schema: lets search engines tie the GitHub and LinkedIn profiles to this site.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: siteUrl,
  jobTitle: "Software Engineer",
  description: site.tagline,
  email: `mailto:${site.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Kampala", addressCountry: "UG" },
  sameAs: [site.github, site.linkedin],
  knowsAbout: ["Software engineering", "Systems design", "AI", "Fintech", "Agritech", "Spring Boot", "Next.js", "Python"],
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <SiteNav />
      <main>
        <SectionReveal />
        <Hero />

        <section id="premise" className="intro section">
          <SectionLabel index="01">PREMISE</SectionLabel>
          <p className="intro-number mono">01</p>
          <p className="intro-statement">
            <Pour>I don’t just build features. <em>I understand the system behind the problem.</em></Pour>
          </p>
          <p className="intro-support">
            <Pour start={0.95} step={0.018}>Every product sits inside a larger system: people, processes, data, constraints and decisions.
            I map those relationships before I write the code.</Pour>
          </p>
        </section>

        <Systems />
        <Lab />
        <Constellation />
        <Philosophy />
        <Experience />
        <Direction />
        <Contact />
      </main>

      <footer className="site-footer">
        <span>ALVIN TAMALE</span>
        <span className="mono">SOFTWARE ENGINEER · SYSTEMS BUILDER · 2026</span>
      </footer>
    </>
  )
}
