"use client"

import { useEffect, useRef, useState } from "react"
import { site } from "@/data/site"
import { MOTION_EVENT, motionOff, setMotion, systemReducedMotion } from "@/lib/motion"

const modules = [
  { id: "premise", index: "01", name: "Premise" },
  { id: "work", index: "02", name: "Systems" },
  { id: "toolbox", index: "03", name: "Toolbox" },
  { id: "approach", index: "04", name: "Philosophy" },
  { id: "about", index: "05", name: "Evolution" },
  { id: "direction", index: "06", name: "Direction" },
  { id: "contact", index: "07", name: "Contact" },
]

// Fixed HUD bar: jump links to every module, the module in view (also kept in the URL hash),
// a scroll progress line and a motion switch. Slides away while scrolling down, back on the way up.
export function SiteNav() {
  const progress = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState<string | null>(null)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const [motion, setMotionState] = useState<"on" | "off" | "system">("on")

  // Progress line is written straight to the DOM (no re-render per scroll frame)
  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 160)
        lastY = y
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  // Active module: whichever crosses a thin band just above the middle of the screen
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return
    const targets = ["top", ...modules.map((m) => m.id)]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)
    // Only rewrite the URL once the visitor scrolls, so a #hash they arrived with isn't dropped
    let scrolled = false
    const onFirstScroll = () => (scrolled = true)
    window.addEventListener("scroll", onFirstScroll, { once: true, passive: true })

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const id = entry.target.id === "top" ? null : entry.target.id
          setActive(id)
          if (scrolled) {
            const { pathname, search } = window.location
            window.history.replaceState(window.history.state, "", id ? `#${id}` : pathname + search)
          }
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    )
    targets.forEach((el) => observer.observe(el))
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", onFirstScroll)
    }
  }, [])

  useEffect(() => {
    const sync = () => setMotionState(systemReducedMotion() ? "system" : motionOff() ? "off" : "on")
    sync()
    window.addEventListener(MOTION_EVENT, sync)
    return () => window.removeEventListener(MOTION_EVENT, sync)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header className="site-nav" data-hidden={hidden && !open ? "" : undefined} data-open={open ? "" : undefined}>
      <div className="site-nav__bar">
        <a href="#top" className="site-nav__brand mono" aria-label={`${site.name}, back to top`}>
          <img className="site-nav__mark" src={site.logo} alt="" width={56} height={32} />
          <span className="site-nav__name">ALVIN TAMALE</span>
        </a>

        <nav className="site-nav__links" id="site-nav-links" aria-label="Sections">
          <ol>
            {modules.map((m) => (
              <li key={m.id}>
                <a href={`#${m.id}`} aria-current={active === m.id ? "location" : undefined} onClick={() => setOpen(false)}>
                  <span>{m.index}</span>
                  {m.name}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="site-nav__actions">
          <button
            type="button"
            className="site-nav__button site-nav__motion mono"
            aria-label="Motion"
            aria-pressed={motion === "on"}
            disabled={motion === "system"}
            title={motion === "system" ? "Reduced motion is set by your device" : "Turn animations on or off"}
            onClick={() => setMotion(motion !== "on")}
          >
            MOTION <b>{motion === "on" ? "ON" : "OFF"}</b>
          </button>
          <a href={site.cv} download="Alvin_Tamale_CV.pdf" className="site-nav__cv mono">CV ↓</a>
          <a href="#contact" className="site-nav__cta mono">CONTACT</a>
          <button
            type="button"
            className="site-nav__button site-nav__menu mono"
            aria-expanded={open}
            aria-controls="site-nav-links"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? "CLOSE" : "MENU"}
          </button>
        </div>
      </div>
      <span className="site-nav__progress" ref={progress} aria-hidden="true" />
    </header>
  )
}
