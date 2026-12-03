"use client"

import { useEffect, useRef, useState } from "react"
import { motionOff } from "@/lib/motion"
import { site } from "@/data/site"

// The Contact circle stays dormant until the visitor reaches the bottom of the page,
// then pops in, sends out a ripple and starts a satellite orbiting it. Alvin's portrait rises into
// it, tinted violet; hovering brings back its full colour.
export function ContactOrbit() {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<"static" | "waiting" | "live">("static")

  useEffect(() => {
    const el = ref.current
    if (!el || !("IntersectionObserver" in window)) return
    if (motionOff()) return

    // The sentinel sits at the end of the Contact section: seeing it means "reached the bottom".
    const sentinel = el.parentElement?.querySelector<HTMLElement>(".contact-sentinel")
    if (!sentinel) return

    setState("waiting")
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setState("live")
        observer.disconnect()
      },
      { threshold: 1 },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={`contact-orbit contact-orbit--${state}`} ref={ref}>
      <span className="contact-orbit__halo" aria-hidden="true" />
      <img className="contact-orbit__portrait" src={site.portrait} alt="Illustrated portrait of Alvin Tamale" width={495} height={760} loading="lazy" decoding="async" />
      <span className="contact-orbit__ripple" aria-hidden="true" />
      <span className="contact-orbit__track" aria-hidden="true"><i /></span>
    </div>
  )
}
