import type { ReactNode } from "react"

// One line drawing per Evolution stage, each a step up from the last:
// machine → application → services → workflow → intelligence.
// Every shape uses pathLength="1" so CSS can draw and pulse them uniformly.

const L = { pathLength: 1 } as const

const chip = (
  <>
    <rect {...L} x="50" y="30" width="60" height="50" rx="3" />
    <rect {...L} x="64" y="44" width="32" height="22" rx="1.5" />
    <path {...L} d="M60 22v8M70 22v8M80 22v8M90 22v8M100 22v8M60 80v8M70 80v8M80 80v8M90 80v8M100 80v8M42 40h8M42 50h8M42 60h8M42 70h8M110 40h8M110 50h8M110 70h8" />
    <path {...L} d="M110 60h22v28h16" />
    <circle {...L} cx="151" cy="88" r="2.5" />
  </>
)

const app = (
  <>
    <rect {...L} x="28" y="18" width="104" height="76" rx="4" />
    <path {...L} d="M28 31h104" />
    <circle {...L} cx="37" cy="24.5" r="1.6" />
    <circle {...L} cx="44" cy="24.5" r="1.6" />
    <circle {...L} cx="51" cy="24.5" r="1.6" />
    <rect {...L} x="37" y="40" width="22" height="45" rx="1.5" />
    <path {...L} d="M68 44h52M68 53h38" />
    <rect {...L} x="68" y="63" width="52" height="22" rx="2" />
  </>
)

const services = (
  <>
    <rect {...L} x="12" y="20" width="38" height="24" rx="2" />
    <rect {...L} x="110" y="20" width="38" height="24" rx="2" />
    <rect {...L} x="61" y="72" width="38" height="24" rx="2" />
    <path {...L} d="M50 32h23M87 32h23" />
    <path {...L} d="M31 44v40h30M129 44v40h-30" />
    <rect {...L} x="74" y="30" width="12" height="10" rx="1.5" />
    <path {...L} d="M76.5 30v-3a3.5 3.5 0 0 1 7 0v3" />
  </>
)

const workflow = (
  <>
    <rect {...L} x="6" y="47" width="26" height="16" rx="3" />
    <rect {...L} x="48" y="22" width="26" height="16" rx="3" />
    <rect {...L} x="48" y="72" width="26" height="16" rx="3" />
    <rect {...L} x="90" y="47" width="26" height="16" rx="3" />
    <rect {...L} x="130" y="47" width="26" height="16" rx="3" />
    <path {...L} d="M32 55c9 0 7-25 16-25M32 55c9 0 7 25 16 25M74 30c9 0 7 25 16 25M74 80c9 0 7-25 16-25M116 55h14" />
    <path {...L} d="M125 51l5 4-5 4" />
  </>
)

const inputs = [18, 37, 56, 75, 94]
const hidden = [32, 56, 80]

const network = (
  <>
    <path
      {...L}
      d={[
        ...inputs.flatMap((y1) => hidden.map((y2) => `M20 ${y1}L72 ${y2}`)),
        ...hidden.map((y) => `M72 ${y}L124 56`),
      ].join("")}
    />
    {inputs.map((y) => <circle {...L} key={`i${y}`} cx="18" cy={y} r="2.5" />)}
    {hidden.map((y) => <circle {...L} key={`h${y}`} cx="72" cy={y} r="3" />)}
    <circle {...L} cx="133" cy="56" r="9" />
  </>
)

export const evolutionGlyphs: { label: string; shapes: ReactNode; core?: boolean }[] = [
  { label: "A circuit chip", shapes: chip },
  { label: "An application window", shapes: app },
  { label: "Three connected services behind a lock", shapes: services },
  { label: "A branching workflow", shapes: workflow },
  { label: "A network converging on a single decision", shapes: network, core: true },
]

export function EvolutionGlyph({ index }: { index: number }) {
  const glyph = evolutionGlyphs[index]
  return (
    <svg className="evo-glyph" viewBox="0 0 160 110" role="img" aria-label={glyph.label}>
      <g className="evo-glyph__trace">{glyph.shapes}</g>
      <g className="evo-glyph__current" aria-hidden="true">{glyph.shapes}</g>
      {glyph.core && <circle className="evo-glyph__core" cx="133" cy="56" r="3.5" />}
    </svg>
  )
}
