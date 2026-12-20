"use client"

import { useEffect, useLayoutEffect, useRef } from "react"
import { liteDevice, motionOff } from "@/lib/motion"
import { site } from "@/data/site"

type NodePoint = {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  phase: number
  delay: number
}

type Pulse = {
  a: number
  b: number
  t: number
  speed: number
}

const lines = [
  { text: "I BUILD", className: "hero-word hero-word--build", whole: false },
  { text: "INTELLIGENT", className: "hero-word hero-word--intelligent", whole: true },
  { text: "SYSTEMS.", className: "hero-word hero-word--systems", whole: false },
]

// Startup sequence (ms): ignition → ring → nodes → connections → online → pulses.
// Kept short: the name, lead and buttons are readable from the first paint, the title finishes ~4s in.
const BOOT = {
  ignition: 0,
  ring: 600,
  nodesStart: 900,
  nodesEnd: 2800,
  linksStart: 1800,
  linksEnd: 3200,
  pulses: 3800,
}
// Past every BOOT stage: where the canvas jumps to when the intro is skipped
const BOOT_DONE = 4500
// Whole hero opening, incl. the INTELLIGENT current starting (globals.css)
const INTRO_MS = 4400
const INTRO_SKIP_EVENT = "introskip"
// When each title line starts (s): I BUILD, then INTELLIGENT, then SYSTEMS.
// The text reveal itself is CSS (heroLetterIn / heroPlateIn in globals.css), so it starts as soon
// as the HTML paints instead of waiting for JS to load and hydrate.
const LINE_DELAY = [0.2, 0.6, 1.9]

// INTELLIGENT assembles Transformers-style: the word is cut into slanted plates (2 per column),
// each flies in from its own direction, swings flat and locks. At ~3.9s (globals.css) the plates
// hand over to the whole word, whose circuit current then starts (4.3s). Seeded, not Math.random, so the
// server and client render the same cuts.
type Plate = { clip: string; style: React.CSSProperties }
const PLATE_COLS = 11
const plates: Plate[] = (() => {
  let seed = 7
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  // Percent of the word box; past 0–100 so glyph overhang (negative letter-spacing) isn't cut off
  const top = -20
  const bottom = 120
  const cuts = Array.from({ length: PLATE_COLS + 1 }, (_, i) => {
    if (i === 0) return { t: -4, b: -4 }
    if (i === PLATE_COLS) return { t: 108, b: 108 }
    const x = (i / PLATE_COLS) * 100 + (rand() - 0.5) * 3
    const slant = (i % 2 ? 1 : -1) * (1 + rand() * 2)
    return { t: x + slant, b: x - slant }
  })
  const xAt = (cut: { t: number; b: number }, y: number) => cut.t + ((cut.b - cut.t) * (y - top)) / (bottom - top)
  const result: Plate[] = []
  for (let c = 0; c < PLATE_COLS; c += 1) {
    const left = cuts[c]
    const right = cuts[c + 1]
    const yl = 50 + (rand() - 0.5) * 16
    const yr = 50 + (rand() - 0.5) * 16
    const pieces = [
      [[xAt(left, top), top], [xAt(right, top), top], [xAt(right, yr), yr], [xAt(left, yl), yl]],
      [[xAt(left, yl), yl], [xAt(right, yr), yr], [xAt(right, bottom), bottom], [xAt(left, bottom), bottom]],
    ]
    pieces.forEach((points, row) => {
      const side = rand() < 0.5 ? -1 : 1
      result.push({
        clip: `polygon(${points.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(", ")})`,
        style: {
          "--d": `${(LINE_DELAY[1] + c * 0.08 + row * 0.15 + rand() * 0.12).toFixed(2)}s`,
          "--x": `${(side * (0.6 + rand() * 1.6)).toFixed(2)}em`,
          "--y": `${((row ? 1 : -1) * (0.4 + rand() * 0.9)).toFixed(2)}em`,
          "--r": `${(side * (20 + rand() * 70)).toFixed(0)}deg`,
          "--ry": `${((rand() < 0.5 ? -1 : 1) * (40 + rand() * 50)).toFixed(0)}deg`,
        } as React.CSSProperties,
      })
    })
  }
  return result
})()
// I BUILD / SYSTEMS. letters each float on their own: different duration, height, sway and tilt,
// starting once that letter has landed (entrance 1.4s). Deterministic so server and client match.
function letterFloat(lineIndex: number, index: number): React.CSSProperties {
  const n = (k: number) => {
    const v = Math.sin((lineIndex + 1) * 97.13 + index * 12.9898 + k * 78.233) * 43758.5453
    return v - Math.floor(v)
  }
  const land = LINE_DELAY[lineIndex] + index * 0.09 + 1.4
  return {
    "--fd": `${land.toFixed(2)}s`,
    "--fdur": `${(4.2 + n(1) * 3).toFixed(2)}s`,
    "--fy": `${(-(0.04 + n(2) * 0.06)).toFixed(3)}em`,
    "--fx": `${((n(3) - 0.5) * 0.04).toFixed(3)}em`,
    "--fr": `${((n(4) - 0.5) * 5).toFixed(1)}deg`,
    // Negative offset into the loop so neighbours are out of phase when skipping the intro
    "--fo": `${(-n(5) * 4).toFixed(2)}s`,
  } as React.CSSProperties
}

// Hero canvas runs at 30fps, like the backdrop, and stops while scrolled out of view.
// Phones and data-saver browsers get 15fps to spare battery and low-end CPUs.
const FRAME_MS = 1000 / 30
const LITE_FRAME_MS = 1000 / 15

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)

function HeroField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const context = canvas.getContext("2d")
    if (!context) return

    // Getter so the nav motion switch applies on the next frame
    const reducedMotion = { get matches() { return motionOff() } }
    const mobile = window.matchMedia("(max-width: 640px)")
    const frameMs = liteDevice() ? LITE_FRAME_MS : FRAME_MS
    let animationFrame = 0
    let width = 0
    let height = 0
    let dpr = 1
    let last = performance.now()
    let start = last
    if (document.documentElement.dataset.intro === "skip") start -= BOOT_DONE
    const onSkip = () => (start = Math.min(start, performance.now() - BOOT_DONE))
    let resizeObserver: ResizeObserver | undefined

    const pointer = { x: 0, y: 0, active: false }
    const nodes: NodePoint[] = []
    const pulses: Pulse[] = []

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      const desired = mobile.matches ? 26 : 48
      while (nodes.length < desired) {
        const x = Math.random() * width
        const y = Math.random() * height
        // Nodes closer to the centre establish first, so the network expands outward
        const reach = Math.hypot(x - width / 2, y - height / 2) / Math.hypot(width / 2, height / 2)
        nodes.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 0.07,
          vy: (Math.random() - 0.5) * 0.07,
          r: Math.random() * 1.4 + 0.45,
          phase: Math.random() * Math.PI * 2,
          delay: BOOT.nodesStart + reach * (BOOT.nodesEnd - BOOT.nodesStart - 300) + Math.random() * 120,
        })
      }
      nodes.length = desired
      pulses.length = Math.min(pulses.length, mobile.matches ? 2 : 4)
    }

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active = true
    }

    const onPointerLeave = () => {
      pointer.active = false
    }

    const addPulse = () => {
      if (nodes.length < 2 || pulses.length >= (mobile.matches ? 2 : 4)) return
      const a = Math.floor(Math.random() * nodes.length)
      let b = Math.floor(Math.random() * nodes.length)
      let attempts = 0
      while (b === a && attempts < 5) {
        b = Math.floor(Math.random() * nodes.length)
        attempts += 1
      }
      pulses.push({ a, b, t: 0, speed: 0.00012 + Math.random() * 0.00008 })
    }

    let inView = true

    const schedule = () => {
      if (!animationFrame && inView && !document.hidden) animationFrame = requestAnimationFrame(draw)
    }

    const draw = (now: number) => {
      animationFrame = 0
      if (now - last < frameMs - 1) {
        schedule()
        return
      }
      const dt = Math.min(now - last, 40)
      last = now
      context.clearRect(0, 0, width, height)

      const elapsed = reducedMotion.matches ? Infinity : now - start
      const nodeReveal = (node: NodePoint) => clamp01((elapsed - node.delay) / 700)
      const linkReveal = clamp01((elapsed - BOOT.linksStart) / (BOOT.linksEnd - BOOT.linksStart))
      const cx = width / 2
      const cy = height / 2

      // Central field ignition
      const ignition = clamp01((elapsed - BOOT.ignition) / 1000) * (1 - clamp01((elapsed - 1800) / 2600))
      if (ignition > 0) {
        const glow = context.createRadialGradient(cx, cy, 0, cx, cy, Math.min(width, height) * 0.45)
        glow.addColorStop(0, `rgba(154,112,255,${0.22 * ignition})`)
        glow.addColorStop(0.4, `rgba(95,140,255,${0.06 * ignition})`)
        glow.addColorStop(1, "rgba(11,10,20,0)")
        context.fillStyle = glow
        context.fillRect(0, 0, width, height)
      }

      // Expanding intelligence ring
      const ring = clamp01((elapsed - BOOT.ring) / 2800)
      if (ring > 0 && ring < 1) {
        const eased = 1 - Math.pow(1 - ring, 3)
        context.beginPath()
        context.arc(cx, cy, eased * Math.hypot(cx, cy), 0, Math.PI * 2)
        context.strokeStyle = `rgba(154,112,255,${0.35 * (1 - ring)})`
        context.lineWidth = 1.2
        context.stroke()
      }

      if (!reducedMotion.matches) {
        nodes.forEach((node, index) => {
          const drift = now * 0.0003 + node.phase
          node.x += node.vx * dt + Math.cos(drift) * 0.015
          node.y += node.vy * dt + Math.sin(drift * 1.13) * 0.015

          if (node.x < -30) node.x = width + 30
          if (node.x > width + 30) node.x = -30
          if (node.y < -30) node.y = height + 30
          if (node.y > height + 30) node.y = -30

          if (pointer.active) {
            const dx = pointer.x - node.x
            const dy = pointer.y - node.y
            const distance = Math.hypot(dx, dy)
            if (distance < 190 && distance > 0) {
              const force = (1 - distance / 190) * 0.055
              node.x -= dx * force * 0.04
              node.y -= dy * force * 0.04
            }
          }

          const reveal = nodeReveal(node)
          if (reveal <= 0) return
          const pulse = 0.5 + Math.sin(now * 0.0012 + node.phase) * 0.25
          // Brief flare as each node comes online
          const flare = reveal < 1 ? Math.sin(reveal * Math.PI) * 2.2 : 0
          context.beginPath()
          context.arc(node.x, node.y, (node.r + pulse * 0.25) * reveal + flare, 0, Math.PI * 2)
          context.fillStyle = `rgba(154,112,255,${(0.22 + pulse * 0.22) * reveal})`
          context.fill()

          if (index === 0 && elapsed > BOOT.pulses && now % 900 < dt) addPulse()
        })
      }

      const maxDistance = mobile.matches ? 125 : 170
      for (let i = 0; linkReveal > 0 && i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const a = nodes[i]
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const distance = Math.hypot(dx, dy)
          if (distance > maxDistance) continue
          const established = linkReveal * Math.min(nodeReveal(a), nodeReveal(b))
          if (established <= 0) continue
          const alpha = (1 - distance / maxDistance) * 0.13 * established
          context.beginPath()
          context.moveTo(a.x, a.y)
          context.lineTo(b.x, b.y)
          context.strokeStyle = `rgba(130,116,185,${alpha})`
          context.lineWidth = 0.65
          context.stroke()
        }
      }

      if (pointer.active && linkReveal >= 1 && !reducedMotion.matches) {
        nodes.forEach((node) => {
          const distance = Math.hypot(pointer.x - node.x, pointer.y - node.y)
          if (distance < 170) {
            context.beginPath()
            context.moveTo(pointer.x, pointer.y)
            context.lineTo(node.x, node.y)
            context.strokeStyle = `rgba(95,140,255,${(1 - distance / 170) * 0.16})`
            context.lineWidth = 0.7
            context.stroke()
          }
        })
      }

      pulses.forEach((pulse, index) => {
        const a = nodes[pulse.a]
        const b = nodes[pulse.b]
        if (!a || !b) return
        pulse.t += dt * pulse.speed
        const x = a.x + (b.x - a.x) * pulse.t
        const y = a.y + (b.y - a.y) * pulse.t
        context.beginPath()
        context.arc(x, y, 2, 0, Math.PI * 2)
        context.fillStyle = "rgba(167,139,255,.85)"
        context.shadowBlur = 16
        context.shadowColor = "rgba(154,112,255,.7)"
        context.fill()
        context.shadowBlur = 0
        if (pulse.t >= 1) pulses.splice(index, 1)
      })

      schedule()
    }

    const onVisibility = () => {
      last = performance.now()
      schedule()
    }

    resize()
    resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    const viewObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      onVisibility()
    })
    viewObserver.observe(canvas)
    document.addEventListener("visibilitychange", onVisibility)
    canvas.addEventListener("pointermove", onPointerMove)
    canvas.addEventListener("pointerleave", onPointerLeave)
    window.addEventListener(INTRO_SKIP_EVENT, onSkip)
    animationFrame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animationFrame)
      resizeObserver?.disconnect()
      viewObserver.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      canvas.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("pointerleave", onPointerLeave)
      window.removeEventListener(INTRO_SKIP_EVENT, onSkip)
    }
  }, [])

  return <canvas ref={canvasRef} className="hero-field" aria-hidden="true" />
}

// Set once the opening has played or been skipped. Module state, so it resets on every full page
// load (the intro plays again on reload) but survives client navigation (back from a case study).
let introSeen = false

// The opening plays on every full page load. Any key, click, wheel, touch or scroll, or the
// SKIP INTRO button, finishes it at once: html[data-intro="skip"] turns the CSS reveal off (globals.css)
// and the canvas jumps past its boot sequence. On a full load, bootScript (layout) sets it before paint.
export function Hero() {
  // Coming back via client navigation: mark it before paint so the reveal doesn’t replay
  useLayoutEffect(() => {
    if (introSeen) document.documentElement.dataset.intro = "skip"
  }, [])

  useEffect(() => {
    const root = document.documentElement
    const remember = () => {
      introSeen = true
      // The full opening plays once per browser tab; reloads and return visits in the tab skip it (bootScript)
      try { sessionStorage.setItem("intro", "seen") } catch {}
    }
    if (root.dataset.intro === "skip" || motionOff()) return remember()
    root.dataset.intro = "play"

    const triggers = ["keydown", "pointerdown", "click", "wheel", "touchstart", "scroll"] as const
    const stopListening = () => triggers.forEach((type) => window.removeEventListener(type, skip))
    const skip = () => {
      stopListening()
      window.clearTimeout(timer)
      remember()
      root.dataset.intro = "skip"
      window.dispatchEvent(new Event(INTRO_SKIP_EVENT))
    }
    const timer = window.setTimeout(() => {
      stopListening()
      remember()
      root.dataset.intro = "done"
    }, INTRO_MS)
    triggers.forEach((type) => window.addEventListener(type, skip, { passive: true }))
    return () => {
      stopListening()
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <section className="hero" id="top">
      <HeroField />
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-glow hero-glow--secondary" aria-hidden="true" />
      <div className="hero-vignette" aria-hidden="true" />
      <div className="hero-scanline" aria-hidden="true" />

      <div className="hero-status mono hero-in hero-in--status" aria-hidden="true">
        <span className="hero-status__dot" /> SYSTEM ONLINE
      </div>

      <div className="hero-content">
        <a href="#contact" className="hero-available mono hero-in hero-in--kicker">
          <span className="hero-available__dot" aria-hidden="true" />
          {site.availability.toUpperCase()}
        </a>
        <h1 className="hero-name hero-in hero-in--kicker">
          {site.name}
          <span className="mono">{site.role.toUpperCase()} · {site.location.toUpperCase()}</span>
        </h1>

        <div className="hero-title" aria-label="I build intelligent systems.">
          {lines.map((line, lineIndex) =>
            line.whole ? (
              <span key={line.text} className={line.className}>
                <span className="hero-word__inner">
                  <span className="hero-word__spacer">{line.text}</span>
                  {/* Light pulses travel along each letter's outline, like current through a circuit */}
                  <svg className="hero-word__circuit hero-word__final" aria-hidden="true">
                    <text x="0" y="50%" className="hero-word__trace">{line.text}</text>
                    <text x="0" y="50%" className="hero-word__current">{line.text}</text>
                    <text x="0" y="50%" className="hero-word__current hero-word__current--fast">{line.text}</text>
                  </svg>
                  <span className="hero-plates" aria-hidden="true">
                    {plates.map((plate, index) => (
                      <span key={index} className="hero-plate" style={{ ...plate.style, clipPath: plate.clip }}>
                        <svg className="hero-word__circuit">
                          <text x="0" y="50%" className="hero-word__trace">{line.text}</text>
                        </svg>
                      </span>
                    ))}
                  </span>
                </span>
              </span>
            ) : (
            <span key={line.text} className={line.className}>
              {Array.from(line.text).map((char, index) => (
                // Outer span floats on its own rhythm; inner span keeps the entrance + hover lift
                <span key={`${line.text}-${index}`} className="hero-float" style={letterFloat(lineIndex, index)}>
                  <span
                    className={`hero-letter ${index % 2 === 0 ? "hero-letter--tilt-l" : "hero-letter--tilt-r"}`}
                    style={{ "--d": `${LINE_DELAY[lineIndex] + index * 0.09}s` } as React.CSSProperties}
                  >
                    {char === " " ? "\u00A0" : char}
                  </span>
                </span>
              ))}
            </span>
            ),
          )}
        </div>

        <div className="hero-bottom">
          <p className="hero-in hero-in--lead">{site.lead}</p>
          <div className="hero-cta-group hero-in hero-in--cta">
            <a href="#lab" className="hero-cta">Try my live demos ↓</a>
            <div className="hero-cta-row">
              <a href={site.cv} download="Alvin_Tamale_CV.pdf" className="hero-button hero-button--primary">Download CV</a>
              <a href={`mailto:${site.email}`} className="hero-button">Email me</a>
            </div>
          </div>
        </div>
      </div>
      <button type="button" className="hero-skip mono">SKIP INTRO →</button>
      <div className="hero-index mono">AT / 001</div>
    </section>
  )
}
