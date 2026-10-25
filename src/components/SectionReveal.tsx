"use client"

import { useEffect } from "react"
import { motionOff } from "@/lib/motion"

// Section modules slide into place (alternating sides) the first time they scroll into view.
// Without JS, or with reduced motion, they're simply shown.
export function SectionReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return
    if (motionOff()) return

    const modules = Array.from(document.querySelectorAll<HTMLElement>("main .section, main .contact-section"))
    modules.forEach((el, i) => {
      el.dataset.side = i % 2 ? "right" : "left"
      // Already on screen at load (e.g. a #hash link): show it as-is so nothing flickers.
      const { top, bottom } = el.getBoundingClientRect()
      el.dataset.reveal = top < window.innerHeight && bottom > 0 ? "shown" : "waiting"
    })
    document.documentElement.classList.add("reveal-ready")

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const el = entry.target as HTMLElement
          el.dataset.reveal = "in"
          observer.unobserve(el)
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    )
    modules.filter((el) => el.dataset.reveal === "waiting").forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return null
}
