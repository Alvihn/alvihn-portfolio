import { Constellation } from "@/components/Constellation"
import { Contact } from "@/components/Contact"
import { Experience } from "@/components/Experience"
import { Hero } from "@/components/Hero"
import { Lab } from "@/components/Lab"
import { Philosophy } from "@/components/Philosophy"
import { SectionReveal } from "@/components/SectionReveal"
import { SiteNav } from "@/components/SiteNav"
import { Services } from "@/components/Services"
import { Systems } from "@/components/Systems"
import { site, siteUrl } from "@/data/site"

// Person schema: lets search engines tie the GitHub and LinkedIn profiles to this site.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: siteUrl,
  jobTitle: "Full-Stack Software Engineer",
  worksFor: { "@type": "Organization", name: site.employer },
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
        <Lab />
        <Systems />
        <Experience />
        <Constellation />
        <Services />
        <Philosophy />
        <Contact />
      </main>

      <footer className="site-footer">
        <span>ALVIN TAMALE</span>
        <span className="mono">FULL-STACK SOFTWARE ENGINEER · KAMPALA · 2026</span>
      </footer>
    </>
  )
}
