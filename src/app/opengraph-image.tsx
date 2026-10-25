import { site } from "@/data/site"
import { ogSize, renderOgCard } from "./og-card"

export const alt = site.title
export const size = ogSize
export const contentType = "image/png"

export default function Image() {
  return renderOgCard({
    eyebrow: "System online",
    title: "I build intelligent systems.",
    subtitle: "Complex, real-world problems — modelled clearly, then turned into software people can actually use.",
    footer: site.role,
  })
}

export const dynamic = "force-static"
