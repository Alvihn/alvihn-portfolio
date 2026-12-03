// Public, open-source builds. Fictional data only, so they can show real code and live demos
// without touching any former employer's IP.
export type Lab = {
  code: string
  title: string
  eyebrow: string
  description: string
  shows: string[]
  flow: string[]
  stack: string[]
  demo: string
  source: string
}

export const labs: Lab[] = [
  {
    code: "LAB.01",
    title: "Explainable Credit Decisions",
    eyebrow: "Decision systems",
    description:
      "A lending engine where the rules are data. Change the borrower or the policy and see the decision, every reason behind it, and what would change it.",
    shows: ["Policy as data", "Per-factor reasons", "Knockout rules", "Replayable audit record"],
    flow: ["APPLICANT", "RULES", "SCORE", "REASONS", "AUDIT"],
    stack: ["TypeScript", "React", "Vitest"],
    demo: "https://alvihn.github.io/credit-decision-lab/",
    source: "https://github.com/Alvihn/credit-decision-lab",
  },
  {
    code: "LAB.02",
    title: "Evidence Finder",
    eyebrow: "Knowledge systems",
    description:
      "Ask a question about a company handbook and get the passages that answer it, with why each matched, which documents are out of date, and an honest “no good evidence”.",
    shows: ["Explainable ranking", "Out-of-date flags", "Honest confidence", "Cited sources"],
    flow: ["QUESTION", "RETRIEVAL", "EVIDENCE", "CONFIDENCE", "CITATION"],
    stack: ["TypeScript", "React", "BM25"],
    demo: "https://alvihn.github.io/evidence-finder/",
    source: "https://github.com/Alvihn/evidence-finder",
  },
]
