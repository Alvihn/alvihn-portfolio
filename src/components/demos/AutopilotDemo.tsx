"use client"

import { useMemo, useState } from "react"
import { SAMPLE_POSTS, VARIABLES, analyse, type Variable } from "@/lib/demos/autopilot"

const SLOTS = ["Monday", "Wednesday", "Friday"]

export function AutopilotDemo() {
  const [posts, setPosts] = useState(SAMPLE_POSTS)
  const [variable, setVariable] = useState<Variable>("format")
  const a = useMemo(() => analyse(posts), [posts])

  const nudge = (id: number, factor: number) =>
    setPosts(posts.map((p) => (p.id === id ? { ...p, reach: Math.max(50, Math.round(p.reach * factor)) } : p)))

  const plan = SLOTS.map((day, i) => {
    const base = { ...a.champion }
    if (i === 2 && a.experiment) return { day, ...base, [a.experiment.variable]: a.experiment.value, test: `Testing ${VARIABLES[a.experiment.variable].label.toLowerCase()} = ${a.experiment.value}` }
    return { day, ...base, test: null as string | null }
  })

  return (
    <div className="demo">
      <div className="demo-split">
        <div className="demo-panel">
          <p className="demo-panel__label mono">MADE-UP POSTS · ACCOUNT MEDIAN REACH {Math.round(a.accountMedian)}</p>
          <ul className="demo-posts">
            {posts.map((p) => {
              const win = a.wins.get(p.id)
              return (
                <li key={p.id} className={win ? "is-win" : ""}>
                  <div>
                    <strong>{p.title}</strong>
                    <span className="demo-muted">{p.format} · {p.hook} · {p.time}</span>
                  </div>
                  <div className="demo-posts__reach">
                    <button type="button" aria-label={`Lower reach of ${p.title}`} onClick={() => nudge(p.id, 0.7)}>−</button>
                    <span className="mono">{p.reach}</span>
                    <button type="button" aria-label={`Raise reach of ${p.title}`} onClick={() => nudge(p.id, 1.4)}>+</button>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="demo-actions">
            <button type="button" className="demo-button demo-button--ghost" onClick={() => setPosts(SAMPLE_POSTS)}>Reset numbers</button>
          </div>
        </div>

        <div className="demo-panel">
          <p className="demo-panel__label mono">PLAYBOOK FINDINGS</p>
          <div className="demo-presets" role="tablist" aria-label="Label">
            {(Object.keys(VARIABLES) as Variable[]).map((v) => (
              <button key={v} type="button" role="tab" aria-selected={v === variable} className={v === variable ? "is-active" : ""} onClick={() => setVariable(v)}>{VARIABLES[v].label}</button>
            ))}
          </div>
          <ul className="demo-list">
            {a.findings[variable].map((f) => (
              <li key={f.value}>
                <span>{f.value}<span className="demo-muted"> · {f.n} posts, {f.wins} wins</span></span>
                <strong className={`demo-badge demo-badge--${f.label.toLowerCase()}`}>{f.label}</strong>
              </li>
            ))}
          </ul>
          <p className="demo-hint">A win is reach above the account median. Promising: 3 of the first 5 won. Rule: 10+ posts, over 60% wins. Retired: 5+ posts, under 40%.</p>

          <p className="demo-panel__label mono demo-gap">NEXT WEEK&apos;S DRAFT SLOTS</p>
          <ul className="demo-list">
            {plan.map((s) => (
              <li key={s.day}>
                <span><strong>{s.day}</strong><span className="demo-muted"> · {s.format}, {s.hook}, {s.topic}, {s.time}</span></span>
                <span className={`demo-badge ${s.test ? "demo-badge--promising" : "demo-badge--rule"}`}>{s.test ? "Experiment" : "Best combo"}</span>
              </li>
            ))}
          </ul>
          {plan[2].test && <p className="demo-hint">{plan[2].test}. Only one variable changes, so the result is readable.</p>}
        </div>
      </div>
    </div>
  )
}
