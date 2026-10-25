import { ImageResponse } from "next/og"

export const ogSize = { width: 1200, height: 630 }

type OgCardProps = {
  eyebrow: string
  title: string
  subtitle: string
  footer: string
}

// Shared 1200×630 card for the home page and case studies, in the site's
// dark violet/blue language. Satori only supports flexbox, so every element
// with more than one child sets display: flex.
export function renderOgCard({ eyebrow, title, subtitle, footer }: OgCardProps) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0b0a14",
          backgroundImage:
            "radial-gradient(circle at 82% 18%, rgba(154,112,255,.32), transparent 45%), radial-gradient(circle at 12% 95%, rgba(95,140,255,.22), transparent 40%)",
          color: "#f2f1f7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 4, color: "#9a70ff" }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: "#5f8cff", boxShadow: "0 0 16px #5f8cff" }} />
          {eyebrow.toUpperCase()}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: title.length > 14 ? 96 : 128, fontWeight: 700, letterSpacing: -4, lineHeight: 0.95 }}>
            {title}
          </div>
          <div style={{ fontSize: 34, lineHeight: 1.35, color: "#aaa8b6", maxWidth: 940 }}>{subtitle}</div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,.14)",
            paddingTop: 26,
            fontSize: 22,
            letterSpacing: 3,
            color: "#8d8c9b",
          }}
        >
          <span>ALVIN TAMALE</span>
          <span>{footer.toUpperCase()}</span>
        </div>
      </div>
    ),
    ogSize,
  )
}
