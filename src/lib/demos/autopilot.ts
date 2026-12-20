// A simulated illustration of a self-improving posting loop. The labels, thresholds and posts
// are simplified and made up for this page; they aren't LinkedIn Autopilot's real rules or data.

export const VARIABLES = {
  format: { label: "Format", values: ["Story", "How-to", "Opinion", "List"] },
  opener: { label: "Opening line", values: ["Question", "Bold claim", "Small moment"] },
  time: { label: "Time of day", values: ["morning", "midday", "evening"] },
} as const

export type Variable = keyof typeof VARIABLES
export type Post = { id: number; title: string; reach: number; format: string; opener: string; time: string }
export type Verdict = "Not enough data" | "Working" | "Not working" | "Unclear"
export type Finding = { value: string; n: number; wins: number; verdict: Verdict }

// Simplified rules for the illustration
const MIN_POSTS = 3
const RANK: Record<Verdict, number> = { Working: 2, Unclear: 1, "Not enough data": 0, "Not working": -1 }

export function median(xs: number[]): number {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

function verdict(n: number, wins: number): Verdict {
  if (n < MIN_POSTS) return "Not enough data"
  if (wins / n >= 2 / 3) return "Working"
  if (wins / n <= 1 / 3) return "Not working"
  return "Unclear"
}

export function analyse(posts: Post[]) {
  const accountMedian = median(posts.map((p) => p.reach))
  const wins = new Map(posts.map((p) => [p.id, p.reach > accountMedian]))
  const findings = {} as Record<Variable, Finding[]>
  for (const v of Object.keys(VARIABLES) as Variable[]) {
    findings[v] = VARIABLES[v].values.map((value) => {
      const mine = posts.filter((p) => p[v] === value)
      const w = mine.filter((p) => wins.get(p.id)).length
      return { value, n: mine.length, wins: w, verdict: verdict(mine.length, w) }
    }).sort((a, b) => RANK[b.verdict] - RANK[a.verdict] || (b.n ? b.wins / b.n : 0) - (a.n ? a.wins / a.n : 0))
  }
  const best = (v: Variable) => findings[v].find((f) => f.n > 0 && f.verdict !== "Not working")?.value ?? VARIABLES[v].values[0]
  const champion = { format: best("format"), opener: best("opener"), time: best("time") }

  // One experiment: the least-tried option that hasn't been ruled out
  let experiment: { variable: Variable; value: string } | null = null
  for (const v of Object.keys(VARIABLES) as Variable[]) {
    const pick = findings[v].filter((f) => f.verdict !== "Not working" && f.value !== champion[v]).sort((a, b) => a.n - b.n)[0]
    if (pick && (!experiment || pick.n < (findings[experiment.variable].find((f) => f.value === experiment!.value)?.n ?? 99))) experiment = { variable: v, value: pick.value }
  }
  return { accountMedian, wins, findings, champion, experiment }
}

// 14 made-up posts, oldest first
export const SAMPLE_POSTS: Post[] = ([
  ["Sample post: a rollback that saved a release", 1840, "Story", "Small moment", "morning"],
  ["Sample post: three checks before adding a service", 960, "List", "Question", "midday"],
  ["Sample post: why caches go stale", 720, "How-to", "Bold claim", "evening"],
  ["Sample post: the bug a code review caught", 2010, "Story", "Small moment", "morning"],
  ["Sample post: search is most of retrieval", 1310, "Opinion", "Bold claim", "morning"],
  ["Sample post: a queue at the market", 1650, "Story", "Small moment", "midday"],
  ["Sample post: five habits for new developers", 880, "List", "Question", "evening"],
  ["Sample post: write tests for prompts", 1120, "Opinion", "Bold claim", "midday"],
  ["Sample post: idempotency keys, explained", 1020, "How-to", "Question", "midday"],
  ["Sample post: dashboards and the wrong question", 690, "Opinion", "Question", "evening"],
  ["Sample post: reading logs first", 1480, "Story", "Small moment", "morning"],
  ["Sample post: reading an unfamiliar codebase", 1150, "List", "Question", "morning"],
  ["Sample post: an agent is a loop with a budget", 1270, "How-to", "Bold claim", "morning"],
  ["Sample post: what a good estimate includes", 940, "Opinion", "Question", "evening"],
] as const).map(([title, reach, format, opener, time], i) => ({ id: i + 1, title, reach, format, opener, time }))
