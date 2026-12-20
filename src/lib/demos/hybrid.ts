// A browser re-creation of HybridBot's design (the bot itself is a private Python project):
// EMA trend + RSI pullback entries, ATR stop, take-profit at 1.5x the stop, fees on both sides,
// pessimistic fills, anti-martingale sizing and hard circuit breakers. Runs on made-up prices.

export type Candle = { day: number; open: number; high: number; low: number; close: number }
export type ProfileName = "conservative" | "balanced" | "aggressive"

export const PROFILES: Record<ProfileName, {
  riskPct: number; maxPositionPct: number; streakBonusPct: number; streakCap: number
  dailyLossPct: number; dailyTargetPct: number; maxConsecutiveLosses: number; killDrawdownPct: number
}> = {
  conservative: { riskPct: 0.5, maxPositionPct: 10, streakBonusPct: 0, streakCap: 3, dailyLossPct: 2, dailyTargetPct: 3, maxConsecutiveLosses: 3, killDrawdownPct: 10 },
  balanced: { riskPct: 1, maxPositionPct: 20, streakBonusPct: 25, streakCap: 3, dailyLossPct: 3, dailyTargetPct: 5, maxConsecutiveLosses: 4, killDrawdownPct: 15 },
  aggressive: { riskPct: 2, maxPositionPct: 30, streakBonusPct: 50, streakCap: 3, dailyLossPct: 5, dailyTargetPct: 8, maxConsecutiveLosses: 5, killDrawdownPct: 20 },
}

const STRATEGY = { emaFast: 9, emaSlow: 21, rsiPeriod: 14, rsiEntry: 50, atrPeriod: 14, atrStopMult: 2, rewardRisk: 1.5, feePct: 0.1 }
const CANDLES_PER_DAY = 24

export type Market = "trending" | "choppy" | "crash"

/** Seeded made-up hourly prices. Each market shape strings together a few drift and volatility regimes. */
export function syntheticCandles(seed: number, market: Market = "trending", count = 2000, start = 40000): Candle[] {
  let s = seed >>> 0 || 1
  const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1_000_000) / 1_000_000 }
  const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(2 * Math.PI * rand())
  // [share of the series, drift per candle, volatility per candle]
  const shapes: Record<Market, [number, number, number][]> = {
    trending: [[0.3, 0.0012, 0.008], [0.2, -0.0004, 0.009], [0.5, 0.0010, 0.008]],
    choppy: [[0.25, 0.0006, 0.011], [0.25, -0.0006, 0.012], [0.25, 0.0007, 0.011], [0.25, -0.0005, 0.012]],
    crash: [[0.4, 0.0011, 0.008], [0.15, -0.0045, 0.022], [0.15, 0.0015, 0.018], [0.3, -0.0012, 0.014]],
  }
  const regimes = shapes[market]
  const out: Candle[] = []
  let price = start
  for (let i = 0; i < count; i++) {
    let at = i / count, k = 0
    while (k < regimes.length - 1 && at >= regimes[k][0]) { at -= regimes[k][0]; k++ }
    const [, drift, vol] = regimes[k]
    const open = price
    const close = Math.max(100, open * (1 + drift + gauss() * vol))
    const wick = Math.abs(gauss()) * vol * 0.5
    out.push({ day: Math.floor(i / CANDLES_PER_DAY), open, close, high: Math.max(open, close) * (1 + wick), low: Math.min(open, close) * (1 - wick) })
    price = close
  }
  return out
}

function ema(values: number[], period: number): (number | null)[] {
  const k = 2 / (period + 1)
  const out: (number | null)[] = []
  let prev: number | null = null
  values.forEach((v, i) => {
    if (i < period - 1) { out.push(null); return }
    prev = prev === null ? values.slice(0, period).reduce((a, b) => a + b, 0) / period : v * k + prev * (1 - k)
    out.push(prev)
  })
  return out
}

function rsi(values: number[], period: number): (number | null)[] {
  const out: (number | null)[] = [null]
  let gain = 0, loss = 0
  for (let i = 1; i < values.length; i++) {
    const d = values[i] - values[i - 1]
    if (i <= period) {
      gain += Math.max(d, 0); loss += Math.max(-d, 0)
      if (i < period) { out.push(null); continue }
      gain /= period; loss /= period
    } else {
      gain = (gain * (period - 1) + Math.max(d, 0)) / period
      loss = (loss * (period - 1) + Math.max(-d, 0)) / period
    }
    out.push(loss === 0 ? 100 : 100 - 100 / (1 + gain / loss))
  }
  return out
}

function atr(c: Candle[], period: number): (number | null)[] {
  const tr = c.map((x, i) => i === 0 ? x.high - x.low : Math.max(x.high - x.low, Math.abs(x.high - c[i - 1].close), Math.abs(x.low - c[i - 1].close)))
  const out: (number | null)[] = []
  let prev: number | null = null
  tr.forEach((v, i) => {
    if (i < period) { out.push(null); return }
    prev = prev === null ? tr.slice(1, period + 1).reduce((a, b) => a + b, 0) / period : (prev * (period - 1) + v) / period
    out.push(prev)
  })
  return out
}

export type Trade = { entryAt: number; exitAt: number; entry: number; exit: number; pnl: number; reason: string; risked: number }
export type Halt = { at: number; reason: string }
export type BacktestResult = {
  equity: number[]; trades: Trade[]; halts: Halt[]; final: number; maxDrawdownPct: number; killedAt: number | null
}

export function backtest(candles: Candle[], profile: ProfileName, startBalance = 10000): BacktestResult {
  const p = PROFILES[profile]
  const closes = candles.map((c) => c.close)
  const ef = ema(closes, STRATEGY.emaFast), es = ema(closes, STRATEGY.emaSlow)
  const r = rsi(closes, STRATEGY.rsiPeriod), a = atr(candles, STRATEGY.atrPeriod)
  const fee = STRATEGY.feePct / 100

  let balance = startBalance, peak = startBalance, dayStart = startBalance, day = -1
  let wins = 0, losses = 0, killed = false, killedAt: number | null = null, maxDd = 0
  let pos: { at: number; entry: number; qty: number; stop: number; tp: number; entryFee: number; risked: number } | null = null
  const trades: Trade[] = [], halts: Halt[] = [], equity: number[] = []
  let lastHalt = ""

  const record = (pnl: number) => {
    balance += pnl
    peak = Math.max(peak, balance)
    if (pnl > 0) { wins++; losses = 0 } else if (pnl < 0) { wins = 0; losses++ }
    const dd = (peak - balance) / peak * 100
    maxDd = Math.max(maxDd, dd)
    if (dd >= p.killDrawdownPct) killed = true
  }
  const gate = (): string | null => {
    if (killed) return `Kill switch: drawdown reached ${p.killDrawdownPct}%. Halted for good.`
    const dayPct = (balance - dayStart) / dayStart * 100
    if (dayPct <= -p.dailyLossPct) return `Daily loss limit (${p.dailyLossPct}%) hit. Done for the day.`
    if (dayPct >= p.dailyTargetPct) return `Daily target (${p.dailyTargetPct}%) reached. Banking the session.`
    if (losses >= p.maxConsecutiveLosses) return `${losses} losses in a row. Paused until tomorrow.`
    return null
  }

  for (let i = 0; i < candles.length; i++) {
    const c = candles[i]
    if (c.day !== day) { day = c.day; dayStart = balance; losses = 0; lastHalt = "" }

    if (pos) {
      let exit: number | null = null, reason = ""
      if (c.low <= pos.stop) { exit = pos.stop; reason = "Stop-loss" }
      else if (c.high >= pos.tp) { exit = pos.tp; reason = "Take-profit" }
      else if (ef[i] !== null && es[i] !== null && (ef[i] as number) < (es[i] as number)) { exit = c.close; reason = "Trend flipped" }
      if (exit !== null) {
        const pnl = pos.qty * (exit - pos.entry) - pos.entryFee - pos.qty * exit * fee
        trades.push({ entryAt: pos.at, exitAt: i, entry: pos.entry, exit, pnl, reason, risked: pos.risked })
        record(pnl)
        if (killed && killedAt === null) killedAt = i
        pos = null
      }
    }

    if (!pos) {
      const blocked = gate()
      if (blocked) {
        if (blocked !== lastHalt) { halts.push({ at: i, reason: blocked }); lastHalt = blocked }
      } else if (ef[i] !== null && es[i] !== null && r[i] !== null && a[i] !== null && (a[i] as number) > 0) {
        if ((ef[i] as number) > (es[i] as number) && (r[i] as number) <= STRATEGY.rsiEntry) {
          const stopDist = STRATEGY.atrStopMult * (a[i] as number)
          const streak = Math.min(wins, p.streakCap)
          const riskAmount = balance * p.riskPct / 100 * (1 + streak * p.streakBonusPct / 100)
          let qty = riskAmount / stopDist
          const maxNotional = balance * p.maxPositionPct / 100
          if (qty * c.close > maxNotional) qty = maxNotional / c.close
          if (qty > 0) {
            pos = { at: i, entry: c.close, qty, stop: c.close - stopDist, tp: c.close + STRATEGY.rewardRisk * stopDist, entryFee: qty * c.close * fee, risked: qty * stopDist }
          }
        }
      }
    }
    equity.push(pos ? balance + pos.qty * (c.close - pos.entry) - pos.entryFee : balance)
  }
  if (pos) {
    const last = candles[candles.length - 1]
    const pnl = pos.qty * (last.close - pos.entry) - pos.entryFee - pos.qty * last.close * fee
    trades.push({ entryAt: pos.at, exitAt: candles.length - 1, entry: pos.entry, exit: last.close, pnl, reason: "End of test", risked: pos.risked })
    record(pnl)
    equity[equity.length - 1] = balance
  }
  return { equity, trades, halts, final: balance, maxDrawdownPct: maxDd, killedAt }
}
