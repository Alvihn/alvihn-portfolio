// A browser re-creation of LinkedIn Autopilot's weekly analysis (the pipeline itself is private):
// a win is reach above the account median, each label value gets a confidence, and the next week's
// plan exploits the best combination while one post tests a single variable. Posts here are made up.

export const VARIABLES = {
  format: { label: "Format", values: ["Personal story", "Explainer", "Opinion", "Lesson list"] },
  hook: { label: "Hook pattern", values: ["Personal admission", "Contradiction", "Everyday moment", "Question", "Bold claim"] },
  topic: { label: "Topic", values: ["Engineering in Public", "Systems Thinking", "AI & Problem Solving", "Career & Learning"] },
  time: { label: "Time of day", values: ["morning", "midday", "evening"] },
} as const

export type Variable = keyof typeof VARIABLES
export type Post = { id: number; title: string; reach: number; format: string; hook: string; topic: string; time: string }
export type Confidence = "Untested" | "Promising" | "Rule" | "Retired" | "Mixed"
export type Finding = { value: string; n: number; wins: number; median: number | null; label: Confidence }

const RANK: Record<Confidence, number> = { Rule: 3, Promising: 2, Mixed: 1, Untested: 0, Retired: -1 }

export function median(xs: number[]): number {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

export function confidence(results: boolean[]): Confidence {
  const n = results.length
  const w = results.filter(Boolean).length
  if (n === 0) return "Untested"
  if (n >= 5 && w / n < 0.4) return "Retired"
  if (n >= 10 && w / n > 0.6) return "Rule"
  if (results.slice(0, 5).filter(Boolean).length >= 3 && w / n >= 0.5) return "Promising"
  return "Mixed"
}

export function analyse(posts: Post[]) {
  const accountMedian = median(posts.map((p) => p.reach))
  const wins = new Map(posts.map((p) => [p.id, p.reach > accountMedian]))
  const findings = {} as Record<Variable, Finding[]>
  for (const v of Object.keys(VARIABLES) as Variable[]) {
    findings[v] = VARIABLES[v].values.map((value) => {
      const mine = posts.filter((p) => p[v] === value)
      const results = mine.map((p) => wins.get(p.id) as boolean)
      return { value, n: mine.length, wins: results.filter(Boolean).length, median: mine.length ? median(mine.map((p) => p.reach)) : null, label: confidence(results) }
    }).sort((a, b) => RANK[b.label] - RANK[a.label] || (b.n ? b.wins / b.n : 0) - (a.n ? a.wins / a.n : 0) || (b.median ?? 0) - (a.median ?? 0))
  }
  const best = (v: Variable) => findings[v].find((f) => f.n > 0 && f.label !== "Retired")?.value ?? VARIABLES[v].values[0]
  const champion = { format: best("format"), hook: best("hook"), topic: best("topic"), time: best("time") }

  // One experiment: the least-tested value that isn't a Rule or Retired, rotating through variables
  let experiment: { variable: Variable; value: string } | null = null
  for (const v of ["time", "hook", "topic", "format"] as Variable[]) {
    const candidates = findings[v].filter((f) => f.label !== "Retired" && f.label !== "Rule").sort((a, b) => a.n - b.n || (b.median ?? 0) - (a.median ?? 0))
    const pick = candidates.find((f) => f.value !== champion[v])
    if (pick) { experiment = { variable: v, value: pick.value }; break }
  }
  return { accountMedian, wins, findings, champion, experiment }
}

// 18 made-up posts, oldest first
export const SAMPLE_POSTS: Post[] = [
  ["What a failed deploy taught me about rollbacks", 1840, "Personal story", "Personal admission", "Engineering in Public", "morning"],
  ["Three questions before you add a microservice", 960, "Lesson list", "Question", "Systems Thinking", "midday"],
  ["Why your cache is lying to you", 720, "Explainer", "Bold claim", "Systems Thinking", "evening"],
  ["The bug I caught in my own code review", 2210, "Personal story", "Personal admission", "Engineering in Public", "morning"],
  ["RAG is mostly a search problem", 1310, "Opinion", "Contradiction", "AI & Problem Solving", "morning"],
  ["The queue in my local market is a load balancer", 1650, "Personal story", "Everyday moment", "Systems Thinking", "morning"],
  ["Five habits from my first year as a developer", 880, "Lesson list", "Question", "Career & Learning", "evening"],
  ["Stop writing prompts, start writing evals", 1120, "Opinion", "Bold claim", "AI & Problem Solving", "midday"],
  ["Ledgers never update, they append", 1490, "Personal story", "Personal admission", "Career & Learning", "morning"],
  ["Idempotency keys, explained with mobile money", 1020, "Explainer", "Everyday moment", "Engineering in Public", "midday"],
  ["Most dashboards answer the wrong question", 690, "Opinion", "Contradiction", "Systems Thinking", "evening"],
  ["The day I learned to read logs first", 1980, "Personal story", "Personal admission", "Engineering in Public", "morning"],
  ["How I read an unfamiliar codebase", 1150, "Lesson list", "Question", "Career & Learning", "morning"],
  ["An agent is a loop with a budget", 1270, "Explainer", "Bold claim", "AI & Problem Solving", "morning"],
  ["The boda stage is a scheduling system", 1720, "Personal story", "Everyday moment", "Systems Thinking", "morning"],
  ["Why I log every decision my code makes", 940, "Opinion", "Contradiction", "Engineering in Public", "evening"],
  ["Feature flags are a promise to clean up", 1380, "Explainer", "Bold claim", "Engineering in Public", "midday"],
  ["What my mentor said about estimates", 1560, "Personal story", "Personal admission", "Career & Learning", "morning"],
].map(([title, reach, format, hook, topic, time], i) => ({ id: i + 1, title, reach, format, hook, topic, time } as Post))
