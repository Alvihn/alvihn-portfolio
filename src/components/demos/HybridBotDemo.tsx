"use client"

import { useMemo, useState } from "react"
import { PROFILES, backtest, syntheticCandles, type Market, type ProfileName } from "@/lib/demos/hybrid"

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
    <svg className="demo-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Made-up price on top, account balance below">
      <text x="0" y="12" className="demo-chart__label">PRICE (MADE UP)</text>
      <path d={line(prices, 20, 90)} className="demo-chart__price" />
      <text x="0" y="140" className="demo-chart__label">ACCOUNT BALANCE</text>
      <path d={line(equity, 148, 100)} className="demo-chart__equity" />
      {haltAt.map((i) => <line key={i} x1={(i / (equity.length - 1)) * W} x2={(i / (equity.length - 1)) * W} y1="148" y2="248" className="demo-chart__halt" />)}
    </svg>
  )
}

export function HybridBotDemo() {
  const [profile, setProfile] = useState<ProfileName>("balanced")
  const [market, setMarket] = useState<Market>("trending")
  const [seed, setSeed] = useState(7)
  const candles = useMemo(() => syntheticCandles(seed, market), [seed, market])
  const result = useMemo(() => backtest(candles, profile, START), [candles, profile])
  const p = PROFILES[profile]
  const winners = result.trades.filter((t) => t.pnl > 0).length
  const breakers = result.halts.reduce<Record<string, number>>((acc, h) => {
    const key = h.reason.split(":")[0].split("(")[0].replace(/\d+ losses in a row.*/, "Losing streak pause").trim()
    acc[key] = (acc[key] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="demo">
      <div className="demo-controls">
        <div className="demo-presets" role="group" aria-label="Risk profile">
          {(Object.keys(PROFILES) as ProfileName[]).map((name) => (
            <button key={name} type="button" className={name === profile ? "is-active" : ""} onClick={() => setProfile(name)}>{name}</button>
          ))}
        </div>
        <div className="demo-presets" role="group" aria-label="Made-up market">
          {(["trending", "choppy", "crash"] as Market[]).map((m) => (
            <button key={m} type="button" className={m === market ? "is-active" : ""} onClick={() => setMarket(m)}>{m} market</button>
          ))}
          <button type="button" onClick={() => setSeed((s) => (s * 48271) % 2147483647)}>Reshuffle prices</button>
        </div>
      </div>

      <div className="demo-stats">
        <div><small>BALANCE</small><strong>{money(result.final)}</strong><span>{pct((result.final / START - 1) * 100)} from {money(START)}</span></div>
        <div><small>TRADES</small><strong>{result.trades.length}</strong><span>{winners} winners</span></div>
        <div><small>WORST DRAWDOWN</small><strong>{result.maxDrawdownPct.toFixed(1)}%</strong><span>kill switch at {p.killDrawdownPct}%</span></div>
        <div><small>RISK PER TRADE</small><strong>{p.riskPct}%</strong><span>never more after a loss</span></div>
      </div>

      <div className="demo-panel">
        <Chart prices={candles.map((c) => c.close)} equity={result.equity} haltAt={result.halts.map((h) => h.at)} />
        <p className="demo-hint">Vertical marks show where a circuit breaker stopped new trades. {result.killedAt !== null && "The kill switch fired, so the bot stopped for good."}</p>
      </div>

      <div className="demo-split">
        <div className="demo-panel">
          <p className="demo-panel__label mono">CIRCUIT BREAKERS THAT FIRED</p>
          {Object.keys(breakers).length ? (
            <ul className="demo-list">{Object.entries(breakers).map(([k, n]) => <li key={k}><span>{k}</span><strong className="mono">{n}×</strong></li>)}</ul>
          ) : <p className="demo-copy">None fired. Each trade risks so little that this run never reached a limit. Try the crash market or the aggressive profile.</p>}
          <p className="demo-panel__label mono demo-gap">THIS PROFILE&apos;S LIMITS</p>
          <ul className="demo-list">
            <li><span>Daily loss limit</span><strong className="mono">{p.dailyLossPct}%</strong></li>
            <li><span>Daily profit target</span><strong className="mono">{p.dailyTargetPct}%</strong></li>
            <li><span>Pause after losses in a row</span><strong className="mono">{p.maxConsecutiveLosses}</strong></li>
            <li><span>Win-streak size bonus</span><strong className="mono">{p.streakBonusPct ? `+${p.streakBonusPct}%/win, cap ${p.streakCap}` : "off"}</strong></li>
          </ul>
        </div>
        <div className="demo-panel">
          <p className="demo-panel__label mono">LAST 8 TRADES</p>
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
