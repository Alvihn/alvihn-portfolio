"use client"

import { useEffect, useMemo, useState } from "react"
import { PATIENT_NAME, SAMPLE_PAGES, appendAudit, extract, redact, verify, verifyChain, type AuditEntry } from "@/lib/demos/juris"

const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function JurisChronicleDemo() {
  const [pages, setPages] = useState<string[]>(SAMPLE_PAGES)
  const [active, setActive] = useState(0)
  const [view, setView] = useState<"original" | "redacted">("redacted")
  const [chain, setChain] = useState<AuditEntry[]>([])
  const [broken, setBroken] = useState(-1)

  const redacted = useMemo(() => pages.map((p) => redact(p, [PATIENT_NAME])), [pages])
  // Extraction only ever sees redacted text; each event is then checked against the page it cites
  const events = useMemo(
    () => redacted.flatMap((r, i) => extract(i + 1, r.text).map((e) => verify(e, r.text))).sort((a, b) => a.date.localeCompare(b.date)),
    [redacted],
  )
  const total = events.reduce((s, e) => s + e.billed, 0)
  const redactionCount = redacted.reduce((s, r) => s + r.found.length, 0)

  useEffect(() => {
    let live = true
    ;(async () => {
      let c: AuditEntry[] = []
      c = await appendAudit(c, "system", "Bundle uploaded: 3 pages, encrypted at rest", "2024-05-01T09:00:00Z")
      c = await appendAudit(c, "system", "Redaction finished before extraction", "2024-05-01T09:00:04Z")
      c = await appendAudit(c, "paralegal@firm", "Reviewed chronology", "2024-05-01T10:12:00Z")
      if (live) { setChain(c); setBroken(await verifyChain(c)) }
    })()
    return () => { live = false }
  }, [])

  const addReview = async () => {
    const c = await appendAudit(chain, "attorney@firm", `Approved chronology (${events.length} events, ${usd(total)})`, new Date().toISOString())
    setChain(c)
    setBroken(await verifyChain(c))
  }
  const tamper = async () => {
    if (chain.length < 2) return
    const c = chain.map((e, i) => (i === 1 ? { ...e, action: "Redaction skipped" } : e))
    setChain(c)
    setBroken(await verifyChain(c))
  }

  return (
    <div className="demo">
      <div className="demo-split">
        <div className="demo-panel">
          <div className="demo-panel__head">
            <p className="demo-panel__label mono">FICTIONAL RECORDS · PAGE {active + 1} OF {pages.length}</p>
            <div className="demo-tabs" role="tablist" aria-label="Page view">
              <button type="button" role="tab" aria-selected={view === "original"} onClick={() => setView("original")}>Original</button>
              <button type="button" role="tab" aria-selected={view === "redacted"} onClick={() => setView("redacted")}>What the AI sees</button>
            </div>
          </div>
          <div className="demo-presets" role="group" aria-label="Pages">
            {pages.map((_, i) => (
              <button key={i} type="button" className={i === active ? "is-active" : ""} onClick={() => setActive(i)}>Page {i + 1}</button>
            ))}
            <button type="button" onClick={() => { setPages(SAMPLE_PAGES); setActive(0) }}>Reset</button>
          </div>
          {view === "original" ? (
            <textarea className="demo-page" value={pages[active]} rows={14} spellCheck={false}
              onChange={(e) => setPages(pages.map((p, i) => (i === active ? e.target.value : p)))}
              aria-label={`Page ${active + 1} text`} />
          ) : (
            <pre className="demo-page demo-page--read">{redacted[active].text}</pre>
          )}
          <p className="demo-hint">
            {redactionCount} identifiers removed before extraction. Edit a page in Original view, for example change a charge, and watch the check below.
          </p>
        </div>

        <div className="demo-panel">
          <p className="demo-panel__label mono">CHRONOLOGY · {events.length} EVENTS · {usd(total)} BILLED</p>
          <ol className="demo-timeline">
            {events.map((e) => (
              <li key={e.id} className={e.flag ? "is-flagged" : ""}>
                <div className="demo-timeline__top">
                  <span className="mono">{e.date}</span>
                  <strong>{usd(e.billed)}</strong>
                </div>
                <p>{e.category} · {e.provider} · {e.facility}</p>
                <p className="demo-muted">{[...e.cpt.map((c) => `CPT ${c}`), ...e.icd10].join(" · ")}</p>
                <p className="demo-cite mono">Page {e.page}: “{e.quote}”</p>
                {e.flag
                  ? <p className="demo-status demo-status--warn">Flagged for review: {e.flag}</p>
                  : <p className="demo-status demo-status--ok">Quote and amount found on the cited page</p>}
              </li>
            ))}
            {events.length === 0 && <li>No labelled encounters found.</li>}
          </ol>
        </div>
      </div>

      <div className="demo-panel">
        <div className="demo-panel__head">
          <p className="demo-panel__label mono">AUDIT TRAIL · SHA-256 HASH CHAIN</p>
          <span className={`demo-status ${broken === -1 ? "demo-status--ok" : "demo-status--warn"}`}>
            {broken === -1 ? "Every entry verifies" : `Entry ${broken + 1} doesn't verify: it was changed after the fact`}
          </span>
        </div>
        <ol className="demo-audit">
          {chain.map((e, i) => (
            <li key={e.hash + i} className={broken !== -1 && i >= broken ? "is-flagged" : ""}>
              <span className="mono">{e.at.slice(0, 16).replace("T", " ")}</span>
              <span>{e.actor}</span>
              <span>{e.action}</span>
              <span className="mono demo-muted">{e.hash.slice(0, 12)}…</span>
            </li>
          ))}
        </ol>
        <div className="demo-actions">
          <button type="button" className="demo-button" onClick={addReview}>Add an approval</button>
          <button type="button" className="demo-button demo-button--ghost" onClick={tamper}>Quietly edit entry 2</button>
        </div>
      </div>
    </div>
  )
}
