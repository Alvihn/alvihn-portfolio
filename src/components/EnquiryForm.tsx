"use client"

import { useState, type FormEvent } from "react"
import { site } from "@/data/site"

// Project enquiry with no third-party form service: the visitor fills in a few fields and the
// message opens ready to send in their email app or in Gmail. A mail link alone can do nothing
// on a computer with no email app set up, so Gmail and copy-to-clipboard are offered beside it.
const timelines = ["Not sure yet", "Within a month", "1 to 3 months", "3+ months"]

export function EnquiryForm() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [project, setProject] = useState("")
  const [timeline, setTimeline] = useState(timelines[0])
  const [budget, setBudget] = useState("")
  const [sent, setSent] = useState(false)
  const [copied, setCopied] = useState(false)

  const subject = `Project enquiry${name.trim() ? ` from ${name.trim()}` : ""}`
  const body = [
    `Hi Alvin,`,
    ``,
    `What I'm building: ${project.trim()}`,
    `Timeline: ${timeline}`,
    budget.trim() ? `Budget range: ${budget.trim()}` : null,
    ``,
    name.trim() || email.trim() ? `${name.trim()}${email.trim() ? ` (${email.trim()})` : ""}` : null,
  ]
    .filter((line) => line !== null)
    .join("\n")

  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(site.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    setSent(true)
    window.location.href = mailto
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`To: ${site.email}\nSubject: ${subject}\n\n${body}`)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <form className="enquiry" onSubmit={onSubmit}>
      <div className="enquiry__row">
        <label>
          <span className="mono">YOUR NAME</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
        </label>
        <label>
          <span className="mono">YOUR EMAIL</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </label>
      </div>
      <label>
        <span className="mono">WHAT ARE YOU BUILDING?</span>
        <textarea value={project} onChange={(e) => setProject(e.target.value)} rows={4} required />
      </label>
      <div className="enquiry__row">
        <label>
          <span className="mono">TIMELINE</span>
          <select value={timeline} onChange={(e) => setTimeline(e.target.value)}>
            {timelines.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label>
          <span className="mono">BUDGET RANGE (OPTIONAL)</span>
          <input value={budget} onChange={(e) => setBudget(e.target.value)} />
        </label>
      </div>

      <div className="enquiry__actions">
        <button type="submit" className="hero-button hero-button--primary">Send with my email app</button>
        <a
          href={gmail}
          target="_blank"
          rel="noreferrer"
          className="hero-button"
          onClick={(event) => {
            const form = event.currentTarget.closest("form")
            if (form && !form.reportValidity()) event.preventDefault()
            else setSent(true)
          }}
        >
          Send with Gmail ↗
        </a>
        <button type="button" className="hero-button" onClick={copy}>{copied ? "Copied" : "Copy message"}</button>
      </div>
      <p className="enquiry__note" aria-live="polite">
        {sent
          ? `If nothing opened, use Gmail or copy the message and send it to ${site.email}.`
          : `Your message opens ready to send to ${site.email}. Nothing is stored on this site.`}
      </p>
    </form>
  )
}
