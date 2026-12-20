// Builds you can try. Fictional or anonymised data only, so they can show real behaviour
// without touching any employer's IP or anyone's real money, records or accounts.
export type Lab = {
  slug: string
  code: string
  title: string
  eyebrow: string
  description: string
  shows: string[]
  flow: string[]
  stack: string[]
  // External demo URL, or a page on this site (starts with "/")
  demo?: string
  // Public repos only. Private projects never link to their code.
  source?: string
  // For demos hosted on this site: what runs for real in the browser, and what's left out
  demoNote?: { runs: string; leftOut: string }
}

export const labs: Lab[] = [
  {
    slug: "credit-decision-lab",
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
    slug: "evidence-finder",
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
    slug: "jurischronicle-ai",
    code: "LAB.03",
    title: "JurisChronicle AI",
    eyebrow: "Legal AI",
    description:
      "Turns a stack of medical records into a source-cited treatment chronology and a draft demand letter for personal-injury firms. Patient details are redacted before any AI model sees a page.",
    shows: ["Redaction before AI", "Quotes checked against the page", "Tamper-evident audit trail", "7-day auto-shred"],
    flow: ["RECORDS", "LOCAL OCR", "REDACTION", "CHRONOLOGY", "DEMAND LETTER"],
    stack: ["Python", "FastAPI", "React", "Celery"],
    demo: "/lab/jurischronicle-ai",
    source: "https://github.com/Alvihn/jurischronicle-ai",
    demoNote: {
      runs: "The project's own redaction rules, rule-based extractor, source check and SHA-256 audit chain, ported to run in your browser on a fictional patient's records.",
      leftOut: "Local OCR of scans, the AI extractor, encryption at rest, the 7-day shredding and the demand letter run on the server, so they aren't part of this page.",
    },
  },
  {
    slug: "sms-money-parser",
    code: "LAB.04",
    title: "SMS Money Parser",
    eyebrow: "Fintech infrastructure",
    description:
      "Reads mobile money and bank SMS into structured transactions on the phone, with no network calls. Covers 52 formats from 14 providers in 5 countries, and ignores look-alike messages from untrusted senders.",
    shows: ["Sender trust checks", "Replay detection", "Learns new formats", "Every format tested in CI"],
    flow: ["SMS", "SENDER CHECK", "TEMPLATE", "TRANSACTION", "LEDGER"],
    stack: ["Kotlin", "Java", "Python", "JavaScript"],
    demo: "/lab/sms-money-parser",
    source: "https://github.com/Alvihn/SMS-Money-Parser-Library",
    demoNote: {
      runs: "The library's JavaScript version with its full template file, the same templates the Kotlin, Java and Python versions use.",
      leftOut: "Replay checks, format discovery and the ledger live in the Kotlin library. The Ssento demo shows what an app builds on top.",
    },
  },
  {
    slug: "ssento",
    code: "LAB.05",
    title: "Ssento Expense Tracker",
    eyebrow: "Personal finance",
    description:
      "A local-first Android app that turns a phone's money SMS into a record of what was actually spent. Moves between your own accounts count as transfers, not spending, and the database is encrypted on the phone.",
    shows: ["Transfer matching", "Fees counted as spending", "Review inbox, no guessing", "Encrypted on-device"],
    flow: ["INBOX", "PARSER", "LEDGER", "REVIEW", "WEEKLY SUMMARY"],
    stack: ["Kotlin", "Jetpack Compose", "Room", "SQLCipher"],
    demo: "/lab/ssento",
    demoNote: {
      runs: "A made-up week of messages read by the public SMS Money Parser, then counted the way the app counts them: spending, income, transfers between your own lines, and what needs review.",
      leftOut: "The app itself is private and runs on Android: SMS capture, the encrypted database, categories and learning new formats aren't part of this page.",
    },
  },
  {
    slug: "hybridbot",
    code: "LAB.06",
    title: "HybridBot",
    eyebrow: "Trading systems",
    description:
      "A multi-broker crypto, forex and stock trading bot built from a study of 56 popular bot strategies. It keeps the filters that helped them survive and removes the loss-chasing that blew them up.",
    shows: ["Risk presets", "Hard circuit breakers", "No size-up after a loss", "Backtest before live"],
    flow: ["CANDLES", "TREND FILTER", "ENTRY", "RISK GATES", "EXIT"],
    stack: ["Python", "ccxt", "OANDA", "Alpaca"],
    demo: "/lab/hybridbot",
    demoNote: {
      runs: "A re-creation of the bot's strategy and risk rules, backtested in your browser on made-up prices. Switch profiles to see the circuit breakers change.",
      leftOut: "The bot is private. Broker connections, live and paper trading, real market data and the dashboard aren't part of this page, and nothing here is trading advice.",
    },
  },
  {
    slug: "linkedin-autopilot",
    code: "LAB.07",
    title: "LinkedIn Autopilot",
    eyebrow: "Automation",
    description:
      "A self-improving posting pipeline on GitHub Actions: Notion queue to Buffer every day, then a weekly pass that measures what worked, updates a playbook and drafts the next posts for approval.",
    shows: ["Wins measured, not guessed", "Confidence per label", "One experiment at a time", "Drafts wait for approval"],
    flow: ["NOTION", "BUFFER", "METRICS", "PLAYBOOK", "DRAFTS"],
    stack: ["Python", "GitHub Actions", "Notion API", "Buffer API"],
    demo: "/lab/linkedin-autopilot",
    demoNote: {
      runs: "A re-creation of the weekly analysis on made-up posts: wins against the median, a confidence for every label, and next week's plan with one experiment.",
      leftOut: "The pipeline is private. Notion, Buffer, LinkedIn and the AI drafting aren't connected here, and no post is real.",
    },
  },
]

export function getLab(slug: string) {
  return labs.find((lab) => lab.slug === slug)
}

export const hostedLabs = labs.filter((lab) => lab.demo?.startsWith("/"))
