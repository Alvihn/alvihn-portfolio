"use client"

import { useMemo, useState } from "react"
import { DEFAULT_CONTROLS, backtest, syntheticCandles, type Controls, type Market } from "@/lib/demos/hybrid"

const START = 10000
const money = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`
const pct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`

function Chart({ prices, equity, haltAt }: { prices: number[]; equity: number[]; haltAt: number[] }) {
  const W = 1000, H = 260
  const line = (xs: number[], top: number, height: number) => {
    const min = Math.min(...xs), max = Math.max(...xs)
    return xs.map((v, i) => `${i ? "L" : "M"}${(i / (xs.length - 1)) * W},${top + height - ((v - min) / (max - min || 1)) * height}`).join("")
  }
  return (
    <svg className="demo-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Made-up price on top, simulated account balance below">
      <text x="0" y="12" className="demo-chart__label">PRICE (MADE UP)</text>
      <path d={line(prices, 20, 90)} className="demo-chart__price" />
      <text x="0" y="140" className="demo-chart__label">ACCOUNT BALANCE (SIMULATED)</text>
      <path d={line(equity, 148, 100)} className="demo-chart__equity" />
      {haltAt.map((i) => <line key={i} x1={(i / (equity.length - 1)) * W} x2={(i / (equity.length - 1)) * W} y1="148" y2="248" className="demo-chart__halt" />)}
    </svg>
  )
}

const SLIDERS: { key: keyof Controls; label: string; min: number; max: number; step: number }[] = [
  { key: "riskPct", label: "Risk per trade", min: 0.5, max: 2, step: 0.5 },
  { key: "dailyLossPct", label: "Daily loss limit", min: 1, max: 5, step: 1 },
  { key: "killDrawdownPct", label: "Kill switch at drawdown", min: 5, max: 25, step: 5 },
]

export function HybridBotDemo() {
  const [controls, setControls] = useState<Controls>(DEFAULT_CONTROLS)
  const [market, setMarket] = useState<Market>("trending")
  const [seed, setSeed] = useState(7)
  const candles = useMemo(() => syntheticCandles(seed, market), [seed, market])
  const result = useMemo(() => backtest(candles, controls, START), [candles, controls])
  const winners = result.trades.filter((t) => t.pnl > 0).length

  return (
    <div className="demo">
      <div className="demo-controls">
        <div className="demo-presets" role="group" aria-label="Made-up market">
          {(["trending", "choppy", "crash"] as Market[]).map((m) => (
            <button key={m} type="button" className={m === market ? "is-active" : ""} onClick={() => setMarket(m)}>{m} market</button>
          ))}
          <button type="button" onClick={() => setSeed((s) => (s * 48271) % 2147483647)}>Reshuffle prices</button>
        </div>
      </div>

      <div className="demo-panel demo-sliders">
        {SLIDERS.map((s) => (
          <label key={s.key} className="demo-range">
            <span>{s.label}: <strong>{controls[s.key]}%</strong></span>
            <input type="range" min={s.min} max={s.max} step={s.step} value={controls[s.key]}
              onChange={(e) => setControls({ ...controls, [s.key]: Number(e.target.value) })} />
          </label>
        ))}
      </div>

      <div className="demo-stats">
        <div><small>BALANCE</small><strong>{money(result.final)}</strong><span>{pct((result.final / START - 1) * 100)} from {money(START)}</span></div>
        <div><small>TRADES</small><strong>{result.trades.length}</strong><span>{winners} winners</span></div>
        <div><small>WORST DRAWDOWN</small><strong>{result.maxDrawdownPct.toFixed(1)}%</strong><span>kill switch at {controls.killDrawdownPct}%</span></div>
        <div><small>SAFETY STOPS</small><strong>{result.halts.length}</strong><span>{result.killedAt !== null ? "kill switch fired" : "trading continued"}</span></div>
      </div>

      <div className="demo-panel">
        <Chart prices={candles.map((c) => c.close)} equity={result.equity} haltAt={result.halts.map((h) => h.at)} />
        <p className="demo-hint">Vertical marks show where a safety rule blocked a trade. Raise the risk or tighten the limits to see them fire.</p>
      </div>

      <div className="demo-split">
        <div className="demo-panel">
          <p className="demo-panel__label mono">HOW EACH TRADE IS DECIDED</p>
          <ol className="demo-steps">
            <li><strong>Signal.</strong> A simple trend signal says when to consider buying. Here it&apos;s a textbook moving-average crossover.</li>
            <li><strong>Exits first.</strong> Every trade gets its stop-loss and take-profit before it opens, with the target further away than the stop.</li>
            <li><strong>Size from risk.</strong> The position is sized so hitting the stop loses only the chosen share of the balance. Size never grows to win back a loss.</li>
            <li><strong>Safety rules.</strong> A daily loss limit pauses trading until tomorrow, and a drawdown kill switch stops the bot for good.</li>
          </ol>
        </div>
        <div className="demo-panel">
          <p className="demo-panel__label mono">LAST 8 SIMULATED TRADES</p>
          <ul className="demo-list">
            {result.trades.slice(-8).reverse().map((t) => (
              <li key={t.entryAt}>
                <span>{t.reason} · risked {money(t.risked)}</span>
                <strong className={`mono ${t.pnl >= 0 ? "demo-pos" : "demo-neg"}`}>{t.pnl >= 0 ? "+" : "-"}{money(Math.abs(t.pnl))}</strong>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
