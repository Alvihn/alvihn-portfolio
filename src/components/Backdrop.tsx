"use client"

import { useEffect, useRef } from "react"
import { MOTION_EVENT, liteDevice, motionOff } from "@/lib/motion"

// Fixed backdrop behind every section, drawn on ONE canvas. Back to front: drifting light, a
// pulsing dot matrix, orbit rings with satellites, a 3D star stream flying out of a drifting
// vanishing point (with warp streaks on surges), wireframe polyhedra drifting in from deep space,
// rising dust, comets crossing from the edges, a sweep beam, then scanlines and vignette.
// A stack of full-screen CSS layers looked the same but had to be re-blended every frame,
// which pegged the CPU on laptops without a strong GPU. Static parts are pre-rendered once
// per resize; each frame (capped at 30fps, paused while the tab is hidden) only blits them
// and draws the moving pieces. Layers lean toward the pointer by their own depth (parallax).
// The canvas starts once the page has loaded and the browser is idle, so it never competes
// with the hero's opening; it opens with a short warp (stars rushing out, then settling).

const VIOLET = "154,112,255"
const BLUE = "95,140,255"
const LAVENDER = "190,170,255"

type Dust = { x: number; y: number; r: number; speed: number; phase: number; near: boolean }
type Star = { x: number; y: number; z: number; sx: number; sy: number; seen: boolean }
type Shape = {
  verts: number[][]; edges: number[][]
  x: number; y: number; z: number; size: number
  ax: number; ay: number; az: number; vx: number; vy: number; vz: number
  tint: string
}
type Comet = { x: number; y: number; dx: number; dy: number; speed: number; tail: number; tint: string }

const PHI = (1 + Math.sqrt(5)) / 2
const STAR_FAR = 4.2
const SHAPE_FAR = 7
const SHAPE_NEAR = 1.3

// Edges = every pair of vertices at the shortest distance (true for all the regular solids here)
const solid = (verts: number[][]) => {
  const len = Math.hypot(...verts[0])
  const unit = verts.map((v) => v.map((c) => c / len))
  const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  let min = Infinity
  for (let i = 0; i < unit.length; i++) for (let j = i + 1; j < unit.length; j++) min = Math.min(min, dist(unit[i], unit[j]))
  const edges: number[][] = []
  for (let i = 0; i < unit.length; i++) for (let j = i + 1; j < unit.length; j++) if (dist(unit[i], unit[j]) < min * 1.01) edges.push([i, j])
  return { verts: unit, edges }
}
const signs = (fn: (a: number, b: number, c: number) => number[][]) =>
  [1, -1].flatMap((a) => [1, -1].flatMap((b) => [1, -1].flatMap((c) => fn(a, b, c))))
const uniq = (verts: number[][]) => [...new Map(verts.map((v) => [v.map((c) => c.toFixed(4)).join(), v])).values()]

// Lat/long globe: 3 rings of latitude + 6 meridians
const globe = () => {
  const verts: number[][] = [[0, 1, 0], [0, -1, 0]]
  const edges: number[][] = []
  const lats = [-.5, 0, .5], lons = 12
  lats.forEach((lat, li) => {
    const y = Math.sin(lat * Math.PI / 2), r = Math.cos(lat * Math.PI / 2)
    for (let k = 0; k < lons; k++) {
      const a = (k / lons) * Math.PI * 2
      verts.push([Math.cos(a) * r, y, Math.sin(a) * r])
      const i = 2 + li * lons + k
      edges.push([i, 2 + li * lons + ((k + 1) % lons)])
      if (k % 2 === 0) edges.push([i, li === 0 ? 1 : i - lons])
      if (li === lats.length - 1 && k % 2 === 0) edges.push([i, 0])
    }
  })
  return { verts, edges }
}

const MODELS = [
  solid(uniq(signs((a, b) => [[0, a, b * PHI], [a, b * PHI, 0], [b * PHI, 0, a]]))), // icosahedron
  solid([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]), // octahedron
  solid(signs((a, b, c) => [[a, b, c]])), // cube
  solid([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]), // tetrahedron
  solid(uniq([...signs((a, b, c) => [[a, b, c]]), ...signs((a, b) => [[0, a / PHI, b * PHI], [a / PHI, b * PHI, 0], [b * PHI, 0, a / PHI]])])), // dodecahedron
  globe(),
]

export function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    // Phones and low-power devices get one still frame instead of a 30fps loop behind the whole page
    const still = () => motionOff() || liteDevice()
    let reduced = still()
    let w = 0, h = 0, dpr = 1, focal = 1
    let matrix: HTMLCanvasElement, overlay: HTMLCanvasElement, sprite: HTMLCanvasElement, blueSprite: HTMLCanvasElement
    let dust: Dust[] = [], stars: Star[] = [], shapes: Shape[] = [], comets: Comet[] = []
    let px = 0, py = 0, tx = 0, ty = 0
    let frame = 0, last = 0, began = 0, nextComet = 2
    let killed = false

    const offscreen = (cw: number, ch: number) => {
      const c = document.createElement("canvas")
      c.width = cw * dpr; c.height = ch * dpr
      const g = c.getContext("2d")!
      g.scale(dpr, dpr)
      return [c, g] as const
    }

    // Dot matrix, faded out toward the edges (pre-rendered with its mask baked in)
    const buildMatrix = () => {
      const [c, g] = offscreen(w + 60, h + 60)
      g.fillStyle = "rgba(200,185,255,.28)"
      for (let y = 13; y < h + 60; y += 26) for (let x = 13; x < w + 60; x += 26) g.fillRect(x, y, 1.2, 1.2)
      g.globalCompositeOperation = "destination-in"
      const mask = g.createRadialGradient(w * .32, h * .36, 0, w * .32, h * .36, Math.max(w, h) * .62)
      mask.addColorStop(0, "rgba(0,0,0,1)"); mask.addColorStop(1, "rgba(0,0,0,.12)")
      g.fillStyle = mask; g.fillRect(0, 0, w + 60, h + 60)
      return c
    }

    // Static top layer: faint orbit lines in two corners, scanlines, vignette
    const buildOverlay = () => {
      const [c, g] = offscreen(w, h)
      const rings = (cx: number, cy: number, step: number, color: string) => {
        g.strokeStyle = color; g.lineWidth = 1
        for (let r = step; r < Math.max(w, h) * .9; r += step) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke() }
      }
      g.save()
      rings(-w * .06, h * 1.08, 210, `rgba(${VIOLET},.06)`)
      rings(w * 1.08, -h * .08, 260, `rgba(${BLUE},.045)`)
      g.globalCompositeOperation = "destination-in"
      const fade = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .2, w / 2, h / 2, Math.max(w, h) * .7)
      fade.addColorStop(0, "rgba(0,0,0,0)"); fade.addColorStop(1, "rgba(0,0,0,1)")
      g.fillStyle = fade; g.fillRect(0, 0, w, h)
      g.restore()
      g.fillStyle = "rgba(255,255,255,.022)"
      for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1)
      const vignette = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .45, w / 2, h / 2, Math.max(w, h) * .75)
      vignette.addColorStop(0, "rgba(6,5,12,0)"); vignette.addColorStop(1, "rgba(6,5,12,.6)")
      g.fillStyle = vignette; g.fillRect(0, 0, w, h)
      return c
    }

    // One soft glowing dot, stamped for every particle, star, vertex and satellite
    const buildSprite = (tint: string) => {
      const [c, g] = offscreen(16, 16)
      const glow = g.createRadialGradient(8, 8, 0, 8, 8, 8)
      glow.addColorStop(0, "rgba(255,255,255,1)")
      glow.addColorStop(.18, "rgba(235,225,255,.95)")
      glow.addColorStop(.35, `rgba(${tint},.45)`)
      glow.addColorStop(1, `rgba(${tint},0)`)
      g.fillStyle = glow; g.fillRect(0, 0, 16, 16)
      return c
    }

    // Stars live in a box in front of the camera; spread is wide enough to fill the screen at the far plane
    const spawnStar = (star: Star, z: number) => {
      star.x = (Math.random() - .5) * 2 * (w / focal) * STAR_FAR * .55
      star.y = (Math.random() - .5) * 2 * (h / focal) * STAR_FAR * .55
      star.z = z; star.seen = false
    }

    // Shapes enter far away, off the centre line (so they drift past the content, not through it)
    const spawnShape = (shape: Partial<Shape>, z: number) => {
      const halfW = (w / 2 / focal) * z, halfH = (h / 2 / focal) * z
      const side = Math.random() < .5 ? -1 : 1
      shape.x = side * halfW * (.35 + Math.random() * .6)
      shape.y = (Math.random() - .5) * 2 * halfH * .85
      shape.z = z
      return shape
    }

    const build = () => {
      const area = w * h
      dust = Array.from({ length: Math.round(area / 8000) }, (_, i) => {
        const near = i % 5 === 0
        return {
          x: Math.random() * w, y: Math.random() * h,
          r: near ? 7 + Math.random() * 4 : 3 + Math.random() * 2.5,
          speed: near ? 16 + Math.random() * 6 : 6 + Math.random() * 5,
          phase: Math.random() * Math.PI * 2,
          near,
        }
      })
      stars = Array.from({ length: Math.round(area / 6500) }, () => {
        const star = { x: 0, y: 0, z: 0, sx: 0, sy: 0, seen: false }
        spawnStar(star, .3 + Math.random() * (STAR_FAR - .3))
        return star
      })
      const count = w < 700 ? 3 : 6
      shapes = Array.from({ length: count }, (_, i) => {
        const model = MODELS[i % MODELS.length]
        return spawnShape({
          verts: model.verts, edges: model.edges,
          size: .2 + Math.random() * .14,
          ax: Math.random() * 6, ay: Math.random() * 6, az: Math.random() * 6,
          vx: (Math.random() - .5) * .5, vy: .15 + Math.random() * .35, vz: (Math.random() - .5) * .3,
          tint: [VIOLET, BLUE, LAVENDER][i % 3],
        }, SHAPE_NEAR + .4 + (i / count) * (SHAPE_FAR - SHAPE_NEAR - .4)) as Shape
      })
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = window.innerWidth; h = window.innerHeight
      focal = Math.max(w, h) * .62
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      matrix = buildMatrix(); overlay = buildOverlay()
      sprite = buildSprite(VIOLET); blueSprite = buildSprite(BLUE)
      build()
    }

    const blob = (cx: number, cy: number, rx: number, ry: number, color: string, alpha: number) => {
      ctx.save()
      ctx.translate(cx, cy); ctx.scale(1, ry / rx)
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
      g.addColorStop(0, `rgba(${color},${alpha})`); g.addColorStop(1, `rgba(${color},0)`)
      ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2)
      ctx.restore()
    }

    const ring = (cx: number, cy: number, r: number, color: string, angle: number) => {
      ctx.strokeStyle = `rgba(${color},.16)`; ctx.lineWidth = 1
      ctx.setLineDash([4, 6]); ctx.lineDashOffset = -angle * r
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke()
      ctx.setLineDash([])
      ctx.drawImage(sprite, cx + Math.cos(angle) * r - 9, cy + Math.sin(angle) * r - 9, 18, 18)
    }

    // Rotate a shape's vertices, project them, and draw back edges dim and front edges bright
    const drawShape = (s: Shape, vpx: number, vpy: number, fade: number) => {
      const cx = Math.cos(s.ax), sx = Math.sin(s.ax), cy = Math.cos(s.ay), sy = Math.sin(s.ay)
      const cz = Math.cos(s.az), sz = Math.sin(s.az)
      const pts = s.verts.map(([x, y, z]) => {
        const x1 = x * cz - y * sz, y1 = x * sz + y * cz // roll (z)
        const y2 = y1 * cx - z * sx, z2 = y1 * sx + z * cx // pitch (x)
        const x3 = x1 * cy + z2 * sy, z3 = z2 * cy - x1 * sy // yaw (y)
        const k = focal / (s.z + z3 * s.size)
        return [vpx + (s.x + x3 * s.size) * k, vpy + (s.y + y2 * s.size) * k, z3]
      })
      const base = Math.min(.75, 1.7 / s.z) * fade
      ctx.lineWidth = Math.max(.6, Math.min(1.4, 2.2 / s.z))
      for (const front of [false, true]) {
        ctx.beginPath()
        for (const [a, b] of s.edges) {
          if ((pts[a][2] + pts[b][2] < 0) !== front) continue
          ctx.moveTo(pts[a][0], pts[a][1]); ctx.lineTo(pts[b][0], pts[b][1])
        }
        ctx.strokeStyle = `rgba(${s.tint},${front ? base : base * .4})`
        ctx.stroke()
      }
      const r = Math.max(3, Math.min(10, 14 / s.z))
      for (const [x, y, z] of pts) {
        ctx.globalAlpha = fade * (z < 0 ? .95 : .4)
        ctx.drawImage(s.tint === BLUE ? blueSprite : sprite, x - r / 2, y - r / 2, r, r)
      }
      ctx.globalAlpha = 1
    }

    const spawnComet = () => {
      // Enter from the top or one side, heading diagonally across and downward
      const fromLeft = Math.random() < .5
      const angle = (fromLeft ? .18 : Math.PI - .18) + (Math.random() - .5) * .5
      comets.push({
        x: fromLeft ? -40 : w + 40, y: Math.random() * h * .55,
        dx: Math.cos(angle), dy: Math.sin(angle),
        speed: 520 + Math.random() * 420, tail: 160 + Math.random() * 180,
        tint: Math.random() < .5 ? VIOLET : BLUE,
      })
    }

    const draw = (time: number, dt: number) => {
      const t = time / 1000
      const since = (time - began) / 1000
      px += (tx - px) * .08; py += (ty - py) * .08
      const shift = (depth: number) => [-px * depth, -py * depth] as const
      ctx.clearRect(0, 0, w, h)

      // Drifting light
      const [ax, ay] = shift(40)
      const drift = Math.sin(t / 13), drift2 = Math.cos(t / 17)
      blob(w * (.18 + drift * .05) + ax, h * (.28 + drift2 * .04) + ay, w * .34, h * .28, VIOLET, .17)
      blob(w * (.82 - drift2 * .05) + ax, h * (.72 - drift * .05) + ay, w * .3, h * .34, BLUE, .13)
      blob(w * (.62 + drift2 * .04) + ax, h * (.14 + drift * .03) + ay, w * .22, h * .18, "190,120,255", .08)

      // Dot matrix, pulsing
      const [mx, my] = shift(14)
      ctx.globalAlpha = .55 + Math.sin(t * .7) * .12
      ctx.drawImage(matrix, -30 + mx, -30 + my, w + 60, h + 60)
      ctx.globalAlpha = 1

      // Turning orbit rings with satellites
      const [rx, ry] = shift(24)
      const vmax = Math.max(w, h)
      ring(-vmax * .3 + vmax * .36 + rx, h + vmax * .34 - vmax * .36 + ry, vmax * .36, VIOLET, t * (Math.PI * 2 / 90))
      ring(w + vmax * .18 - vmax * .23 + rx, -vmax * .2 + vmax * .23 + ry, vmax * .23, BLUE, -t * (Math.PI * 2 / 70))

      // Camera: the vanishing point drifts slowly and swings against the pointer
      const vpx = w * (.5 + Math.sin(t / 23) * .12) - px * 90
      const vpy = h * (.46 + Math.cos(t / 29) * .08) - py * 70

      // Speed: a warp on arrival that settles to a cruise, plus a surge every 26s
      const cycle = ((t - 9) % 26 + 26) % 26
      const surge = cycle < 3.2 ? Math.sin((cycle / 3.2) * Math.PI) : 0
      const speed = .22 + 3.4 * Math.exp(-since / .7) + 1.5 * surge * surge
      const streaky = speed > .6

      // Shockwave ring from the vanishing point at the peak of each surge
      if (cycle > 1.4 && cycle < 4.4) {
        const p = (cycle - 1.4) / 3
        ctx.strokeStyle = `rgba(${LAVENDER},${.22 * (1 - p)})`; ctx.lineWidth = 1.2
        ctx.beginPath(); ctx.ellipse(vpx, vpy, p * w * .8, p * w * .8 * .38, 0, 0, Math.PI * 2); ctx.stroke()
      }

      // 3D star stream: points fly toward the camera out of the vanishing point
      ctx.beginPath()
      for (const s of stars) {
        s.z -= speed * dt
        if (s.z < .12) spawnStar(s, STAR_FAR)
        const k = focal / s.z
        const x = vpx + s.x * k, y = vpy + s.y * k
        if (x < -60 || x > w + 60 || y < -60 || y > h + 60) { spawnStar(s, STAR_FAR - Math.random() * .6); continue }
        const r = Math.min(8, 1.6 / s.z + .6)
        const alpha = Math.min(1, (STAR_FAR - s.z) * 1.2) * Math.min(1, s.z * 2.5)
        if (streaky && s.seen) { ctx.moveTo(s.sx, s.sy); ctx.lineTo(x, y) }
        ctx.globalAlpha = alpha * .9
        ctx.drawImage(s.x > 0 ? blueSprite : sprite, x - r, y - r, r * 2, r * 2)
        s.sx = x; s.sy = y; s.seen = true
      }
      ctx.globalAlpha = 1
      if (streaky) {
        ctx.strokeStyle = `rgba(${LAVENDER},${Math.min(.45, (speed - .6) * .25)})`; ctx.lineWidth = 1
        ctx.stroke()
      }

      // Wireframe solids drifting in from deep space, nearest drawn last
      shapes.sort((a, b) => b.z - a.z)
      for (const s of shapes) {
        s.z -= (.09 + speed * .12) * dt
        s.ax += s.vx * dt; s.ay += s.vy * dt; s.az += s.vz * dt
        if (s.z < SHAPE_NEAR) spawnShape(s, SHAPE_FAR)
        const fade = Math.min(1, (SHAPE_FAR - s.z) / 1.5) * Math.min(1, (s.z - SHAPE_NEAR) / .6)
        drawShape(s, vpx, vpy, fade)
      }

      // Rising dust (near motes move faster and lean further = depth)
      const [fx, fy] = shift(30), [nx, ny] = shift(60)
      for (const p of dust) {
        const y = ((p.y - t * p.speed) % (h + 40) + h + 40) % (h + 40) - 20
        ctx.globalAlpha = p.near ? .75 + Math.sin(t * 1.05 + p.phase) * .25 : .8
        ctx.drawImage(sprite, p.x + (p.near ? nx : fx) - p.r, y + (p.near ? ny : fy) - p.r, p.r * 2, p.r * 2)
      }
      ctx.globalAlpha = 1

      // Comets crossing from the edges, every few seconds
      if (since > nextComet) { spawnComet(); nextComet = since + 3 + Math.random() * 5 }
      comets = comets.filter((c) => {
        c.x += c.dx * c.speed * dt; c.y += c.dy * c.speed * dt
        const tx0 = c.x - c.dx * c.tail, ty0 = c.y - c.dy * c.tail
        const trail = ctx.createLinearGradient(tx0, ty0, c.x, c.y)
        trail.addColorStop(0, `rgba(${c.tint},0)`); trail.addColorStop(1, `rgba(${LAVENDER},.7)`)
        ctx.strokeStyle = trail; ctx.lineWidth = 1.6
        ctx.beginPath(); ctx.moveTo(tx0, ty0); ctx.lineTo(c.x, c.y); ctx.stroke()
        ctx.drawImage(c.tint === BLUE ? blueSprite : sprite, c.x - 9, c.y - 9, 18, 18)
        return c.x > -c.tail - 60 && c.x < w + c.tail + 60 && c.y < h + c.tail + 60
      })

      // Sweep beam: crosses the screen in ~8s, then rests (14s cycle)
      const beamCycle = ((t - 3) % 14 + 14) % 14
      if (t > 3 && beamCycle < 7.7) {
        const p = beamCycle / 7.7
        const eased = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
        const by = -h * .3 + eased * h * 1.35
        const beam = ctx.createLinearGradient(0, by - h * .26, 0, by)
        beam.addColorStop(0, "rgba(124,96,255,0)")
        beam.addColorStop(.7, "rgba(124,96,255,.035)")
        beam.addColorStop(.99, "rgba(170,150,255,.11)")
        beam.addColorStop(1, "rgba(200,190,255,.28)")
        ctx.globalAlpha = Math.min(1, p * 12, (1 - p) * 12)
        ctx.fillStyle = beam; ctx.fillRect(0, by - h * .26, w, h * .26)
        ctx.globalAlpha = 1
      }

      ctx.drawImage(overlay, 0, 0, w, h)
    }

    const loop = (time: number) => {
      frame = requestAnimationFrame(loop)
      if (time - last < 33) return
      const dt = Math.min((time - last) / 1000, .1)
      last = time
      draw(time, dt)
    }
    const start = () => { if (!frame && !reduced && !document.hidden && began) { last = performance.now(); frame = requestAnimationFrame(loop) } }
    const stop = () => { cancelAnimationFrame(frame); frame = 0 }

    const onResize = () => { resize(); if (reduced) draw(began, 0) }
    const onMove = (event: PointerEvent) => {
      tx = event.clientX / window.innerWidth - .5
      ty = event.clientY / window.innerHeight - .5
    }
    const onVisibility = () => (document.hidden ? stop() : start())
    // Motion switch in the nav: freeze on the current frame, or carry on from it
    const onMotion = () => {
      reduced = still()
      if (reduced) stop()
      else start()
    }
    window.addEventListener(MOTION_EVENT, onMotion)

    // Boot after load + idle, so the hero gets the CPU first; the canvas fades in (CSS)
    const boot = () => {
      if (killed) return
      began = performance.now()
      resize()
      canvas.classList.add("is-on")
      if (reduced) draw(began + 60000, 0)
      else start()
      window.addEventListener("resize", onResize)
      window.addEventListener("pointermove", onMove, { passive: true })
      document.addEventListener("visibilitychange", onVisibility)
    }
    const idle = () => (typeof requestIdleCallback === "function" ? requestIdleCallback(boot, { timeout: 900 }) : setTimeout(boot, 200))
    if (document.readyState === "complete") idle()
    else window.addEventListener("load", idle, { once: true })

    return () => {
      killed = true
      stop()
      window.removeEventListener("load", idle)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("visibilitychange", onVisibility)
      window.removeEventListener(MOTION_EVENT, onMotion)
    }
  }, [])

  return <canvas className="backdrop" ref={ref} aria-hidden="true" />
}
