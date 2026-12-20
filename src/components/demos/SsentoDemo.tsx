"use client"

import { useMemo, useState } from "react"
import { SAMPLE_WEEK, countWeek, summarise, type Row } from "@/lib/demos/ssento"

const ugx = (n: number) => `UGX ${Math.round(n).toLocaleString("en-US")}`

export function SsentoDemo() {
  const [shown, setShown] = useState(SAMPLE_WEEK.length)
  const [open, setOpen] = useState<number | null>(null)
  const rows = useMemo(() => countWeek(SAMPLE_WEEK.slice(0, shown)), [shown])
  const s = summarise(rows)
  const maxCat = Math.max(1, ...Object.values(s.byCategory))

  return (
    <div className="demo">
      <div className="demo-controls">
        <label className="demo-range">
          <span>Messages received this week: <strong>{shown}</strong> of {SAMPLE_WEEK.length}</span>
          <input type="range" min={1} max={SAMPLE_WEEK.length} value={shown} onChange={(e) => setShown(Number(e.target.value))} />
        </label>
      </div>

      <div className="demo-stats">
        <div><small>SPENT</small><strong>{ugx(s.spent)}</strong><span>includes {ugx(s.fees)} in fees and tax</span></div>
        <div><small>RECEIVED</small><strong>{ugx(s.received)}</strong><span>income only</span></div>
        <div><small>MOVED BETWEEN YOUR ACCOUNTS</small><strong>{ugx(s.moved)}</strong><span>not spending, not income</span></div>
        <div><small>NEEDS REVIEW</small><strong>{s.review}</strong><span>never guessed at</span></div>
      </div>

      <div className="demo-split">
        <div className="demo-panel">
          <p className="demo-panel__label mono">INBOX → TRANSACTIONS (TAP ONE FOR WHY)</p>
          <ul className="demo-txns">
            {rows.map((r: Row, i) => (
              <li key={i} className={`demo-txn demo-txn--${r.counted.replace(" ", "-").toLowerCase()}`}>
                <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                  <span className="mono demo-muted">{r.sms.receivedAt} · {r.sms.sender}</span>
                  <span className="demo-txn__main">
                    <strong>{r.label}</strong>
                    <span className="mono">{r.amount ? ugx(r.amount) : "-"}</span>
                  </span>
                  <span className="demo-txn__tag">{r.counted}{r.counted !== "Needs review" && r.category !== "Transfer" ? ` · ${r.category}` : ""}</span>
                </button>
                {open === i && (
                  <div className="demo-txn__why">
                    <p>{r.why}</p>
                    <p className="demo-cite mono">{r.sms.body}</p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
        <div className="demo-panel">
          <p className="demo-panel__label mono">SPENDING BY CATEGORY</p>
          <ul className="demo-bars">
            {Object.entries(s.byCategory).sort((a, b) => b[1] - a[1]).map(([cat, v]) => (
              <li key={cat}>
                <span>{cat}</span>
                <span className="demo-bars__track"><i style={{ width: `${(v / maxCat) * 100}%` }} /></span>
                <span className="mono">{ugx(v)}</span>
              </li>
            ))}
          </ul>
          <p className="demo-hint">The Airtel send to your own MTN line and its arrival on MTN are matched as one transfer, so they don&apos;t inflate spending or income. Only the send fee counts.</p>
        </div>
      </div>
    </div>
  )
}
