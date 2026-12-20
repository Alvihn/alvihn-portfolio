// A simulated illustration of how a rule-based trading bot with risk controls works.
// The strategy is a generic textbook moving-average crossover and every number is illustrative.
// None of it is HybridBot's actual strategy, parameters or risk settings. Prices are made up.

export type Candle = { day: number; open: number; high: number; low: number; close: number }
export type Market = "trending" | "choppy" | "crash"

export type Controls = {
  riskPct: number        // share of the balance lost if a trade hits its stop
  dailyLossPct: number   // stop trading for the day after losing this much
  killDrawdownPct: number // stop for good after falling this far from the peak
}

export const DEFAULT_CONTROLS: Controls = { riskPct: 1, dailyLossPct: 3, killDrawdownPct: 15 }

const CANDLES_PER_DAY = 24
const FAST = 10, SLOW = 30, STOP_PCT = 2, TARGET_PCT = 4, FEE_PCT = 0.1, MAX_POSITION_PCT = 100

/** Seeded made-up hourly prices, strung together from a few drift and volatility regimes. */
export function syntheticCandles(seed: number, market: Market = "trending", count = 2000, start = 100): Candle[] {
  let s = seed >>> 0 || 1
  const rand = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1_000_000) / 1_000_000 }
  const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(2 * Math.PI * rand())
  const shapes: Record<Market, [number, number, number][]> = {
    trending: [[0.3, 0.0012, 0.008], [0.2, -0.0004, 0.009], [0.5, 0.001, 0.008]],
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
    const close = Math.max(1, open * (1 + drift + gauss() * vol))
    const wick = Math.abs(gauss()) * vol * 0.5
    out.push({ day: Math.floor(i / CANDLES_PER_DAY), open, close, high: Math.max(open, close) * (1 + wick), low: Math.min(open, close) * (1 - wick) })
    price = close
  }
  return out
}

function sma(values: number[], period: number): (number | null)[] {
  let sum = 0
  return values.map((v, i) => {
    sum += v
    if (i >= period) sum -= values[i - period]
    return i >= period - 1 ? sum / period : null
  })
}

export type Trade = { entryAt: number; exitAt: number; pnl: number; reason: string; risked: number }
export type Halt = { at: number; reason: string }
export type BacktestResult = { equity: number[]; trades: Trade[]; halts: Halt[]; final: number; maxDrawdownPct: number; killedAt: number | null }

export function backtest(candles: Candle[], c: Controls, startBalance = 10000): BacktestResult {
  const closes = candles.map((x) => x.close)
  const fast = sma(closes, FAST), slow = sma(closes, SLOW)
  const fee = FEE_PCT / 100
  let balance = startBalance, peak = startBalance, dayStart = startBalance, day = -1
  let killed = false, killedAt: number | null = null, maxDd = 0, lastHalt = ""
  let pos: { at: number; entry: number; qty: number; stop: number; target: number; entryFee: number; risked: number } | null = null
  const trades: Trade[] = [], halts: Halt[] = [], equity: number[] = []

  const settle = (i: number, exit: number, reason: string) => {
    if (!pos) return
    const pnl = pos.qty * (exit - pos.entry) - pos.entryFee - pos.qty * exit * fee
    trades.push({ entryAt: pos.at, exitAt: i, pnl, reason, risked: pos.risked })
    balance += pnl
    peak = Math.max(peak, balance)
    const dd = (peak - balance) / peak * 100
    maxDd = Math.max(maxDd, dd)
    if (dd >= c.killDrawdownPct && !killed) { killed = true; killedAt = i }
    pos = null
  }

  for (let i = 0; i < candles.length; i++) {
    const k = candles[i]
    if (k.day !== day) { day = k.day; dayStart = balance; lastHalt = "" }
    if (pos) {
      if (k.low <= pos.stop) settle(i, pos.stop, "Stop-loss")
      else if (k.high >= pos.target) settle(i, pos.target, "Take-profit")
      else if ((fast[i] ?? 0) < (slow[i] ?? 0)) settle(i, k.close, "Signal reversed")
    }
    if (!pos && fast[i] !== null && slow[i] !== null && fast[i - 1] != null && slow[i - 1] != null) {
      const crossedUp = (fast[i] as number) > (slow[i] as number) && (fast[i - 1] as number) <= (slow[i - 1] as number)
      if (crossedUp) {
        const dayPct = (balance - dayStart) / dayStart * 100
        const blocked = killed ? "Kill switch: drawdown limit reached. Stopped for good."
          : dayPct <= -c.dailyLossPct ? "Daily loss limit reached. No more trades today." : null
        if (blocked) {
          const seen = killed ? halts.some((h) => h.reason === blocked) : blocked === lastHalt
          if (!seen) halts.push({ at: i, reason: blocked })
          lastHalt = blocked
        } else {
          const stopDist = k.close * STOP_PCT / 100
          let qty = balance * c.riskPct / 100 / stopDist
          const maxQty = balance * MAX_POSITION_PCT / 100 / k.close
          if (qty > maxQty) qty = maxQty
          pos = { at: i, entry: k.close, qty, stop: k.close - stopDist, target: k.close * (1 + TARGET_PCT / 100), entryFee: qty * k.close * fee, risked: qty * stopDist }
        }
      }
    }
    equity.push(pos ? balance + pos.qty * (k.close - pos.entry) - pos.entryFee : balance)
  }
  if (pos) { settle(candles.length - 1, candles[candles.length - 1].close, "End of test"); equity[equity.length - 1] = balance }
  return { equity, trades, halts, final: balance, maxDrawdownPct: maxDd, killedAt }
}
