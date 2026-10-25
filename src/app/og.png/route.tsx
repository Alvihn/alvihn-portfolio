import { site } from "@/data/site"
import { renderOgCard } from "../og-card"

// A route named og.png (not the opengraph-image convention) so the static
// export writes a real .png file that GitHub Pages serves as image/png
export const dynamic = "force-static"

export function GET() {
  return renderOgCard({
    eyebrow: "System online",
    title: "I build intelligent systems.",
    subtitle: "Complex, real-world problems — modelled clearly, then turned into software people can actually use.",
    footer: site.role,
  })
}
