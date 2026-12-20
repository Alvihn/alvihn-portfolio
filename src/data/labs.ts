// Public, open-source builds. Fictional or anonymised data only, so they can show real code
// (and, where it runs in a browser, a live demo) without touching any former employer's IP.
export type Lab = {
  code: string
  title: string
  eyebrow: string
  description: string
  shows: string[]
  flow: string[]
  stack: string[]
  // Leave out when the build can't run in a browser (a library, or an app that needs its own
  // server). The card then shows OPEN SOURCE instead of LIVE and links to the source only.
  demo?: string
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
  {
    code: "LAB.03",
    title: "JurisChronicle AI",
    eyebrow: "Legal AI",
    description:
      "Turns a stack of medical records into a source-cited treatment chronology and a draft demand letter for personal-injury firms. Patient details are redacted before any AI model sees a page.",
    shows: ["Redaction before AI", "Quotes checked against the page", "Tamper-evident audit trail", "7-day auto-shred"],
    flow: ["RECORDS", "LOCAL OCR", "REDACTION", "CHRONOLOGY", "DEMAND LETTER"],
    stack: ["Python", "FastAPI", "React", "Celery"],
    source: "https://github.com/Alvihn/jurischronicle-ai",
  },
  {
    code: "LAB.04",
    title: "SMS Money Parser",
    eyebrow: "Fintech infrastructure",
    description:
      "Reads mobile money and bank SMS into structured transactions on the phone, with no network calls. Covers 52 formats from 14 providers in 5 countries, and ignores look-alike messages from untrusted senders.",
    shows: ["Sender trust checks", "Replay detection", "Learns new formats", "Every format tested in CI"],
    flow: ["SMS", "SENDER CHECK", "TEMPLATE", "TRANSACTION", "LEDGER"],
    stack: ["Kotlin", "Java", "Python", "JavaScript"],
    source: "https://github.com/Alvihn/SMS-Money-Parser-Library",
  },
]
