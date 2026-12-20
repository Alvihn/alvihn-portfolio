// Browser port of JurisChronicle AI's deterministic pipeline steps (github.com/Alvihn/jurischronicle-ai):
// PHI redaction (backend/ingestion/pii_scrubber.py), the rule-based extractor and the
// source verification check (backend/agents/extraction_agent.py), and the SHA-256 audit chain.
// Local OCR and the LLM extractor run on the server and are not part of this demo.

export const PATIENT_NAME = "Marcus Vance"

// Fictional bundle, the same one the project's tests use (backend/tests/sample_bundle.py).
export const SAMPLE_PAGES: string[] = [
  `EMERGENCY DEPARTMENT RECORD
Date of Service: 03/14/2024
Provider: Dr. Gregory Vance, MD
Facility: St. Jude Memorial Hospital
Patient: ${PATIENT_NAME}   MRN: STJ-0048213   SSN: 512-44-9031
Chief complaint: rear-end motor vehicle collision, severe neck pain and headache.
Diagnosis (ICD-10): S13.4XXA, S06.0X1A
CPT 99285 Level 5 ED evaluation $4,850.00
CPT 70450 CT head without contrast $2,100.00
Total Billed: $6,950.00`,
  `RADIOLOGY REPORT
Date of Service: 2024-03-21
Provider: Dr. Priya Raman, MD
Facility: Westside Imaging Center
MRI cervical spine shows C5-C6 disc herniation with left foraminal narrowing.
Diagnosis: M50.121
CPT 72141 MRI cervical spine without contrast $3,200.00`,
  `PHYSICAL THERAPY EVALUATION
Date of Service: 2024-04-02
Therapist: Jordan Lee, DPT
Facility: Motion Rehab Clinic
Therapeutic exercise and manual therapy for cervical strain. Contact 555-201-8890.
Diagnosis: S13.4XXA
CPT 97161 PT evaluation $350.00
CPT 97110 Therapeutic exercise $180.00

Date of Service: 2024-04-09
Therapist: Jordan Lee, DPT
Facility: Motion Rehab Clinic
Follow-up session, range of motion improving.
CPT 97110 Therapeutic exercise $180.00`,
]

// ---- Redaction -----------------------------------------------------------------------------

const PATTERNS: [string, RegExp][] = [
  ["SSN", /\b(?!000|666|9\d{2})\d{3}[- ]?(?!00)\d{2}[- ]?(?!0000)\d{4}\b/g],
  ["PHONE", /\b(?:\+?1[-. ]?)?\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})\b/g],
  ["EMAIL", /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,7}\b/g],
  ["MRN", /\b(?:MRN|Medical Record No|Patient ID)\s*[:#]\s*([A-Z0-9-]{6,14})\b/gi],
  ["POLICY_ID", /\b(?:Policy|Claim|Member ID)\s*[:#]\s*([A-Z0-9-]{8,18})\b/gi],
  ["CREDIT_CARD", /\b(?:\d{4}[- ]?){3}\d{4}\b/g],
  ["DOB", /\b(?:DOB|D\.O\.B\.|Date of Birth|Birth ?date)\s*[:#]?\s*(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}-\d{2}-\d{2})/gi],
  ["ADDRESS", /\b\d{1,6}\s+(?:[A-Z][a-z]+\s){1,4}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Court|Ct|Way|Place|Pl|Terrace|Circle)\b\.?/g],
]

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

function namePatterns(fullName: string): RegExp[] {
  const parts = fullName.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return []
  if (parts.length < 2) return [new RegExp(`\\b${esc(parts[0])}\\b`, "gi")]
  const first = esc(parts[0])
  const last = esc(parts[parts.length - 1])
  return [
    new RegExp(`\\b${last},\\s*${first}(?:\\s+[A-Z][a-z]*\\.?)?(?![\\w])`, "gi"),
    new RegExp(`\\b${first}(?:\\s+[A-Z][a-z]*\\.?)?\\s+${last}\\b`, "gi"),
  ]
}

export type Redaction = { type: string; text: string }

export function redact(text: string, knownNames: string[]): { text: string; found: Redaction[] } {
  let out = text
  const found: Redaction[] = []
  for (const name of knownNames) {
    for (const re of namePatterns(name)) {
      out = out.replace(re, (m) => { found.push({ type: "NAME", text: m }); return "[NAME_REDACTED]" })
    }
  }
  for (const [type, re] of PATTERNS) {
    out = out.replace(re, (m) => { found.push({ type, text: m }); return `[${type}_REDACTED]` })
  }
  return { text: out, found }
}

// ---- Rule-based extraction -----------------------------------------------------------------

const MONEY = /\$\s?(\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\d+(?:\.\d{2})?)/
const MONEY_ALL = new RegExp(MONEY.source, "g")
const ISO_DATE = /\b(\d{4})-(\d{2})-(\d{2})\b/
const US_DATE = /\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/
const CPT = /\b(?:CPT|HCPCS)(?:\s+code)?\s*[:#]?\s*([A-Z]?\d{4,5}[A-Z]?)\b/i
const ICD10 = /\b([A-TV-Z]\d{2}(?:\.[0-9A-Z]{1,4})?)\b/g
const FIELDS = {
  provider: /^\s*(?:provider|physician|attending|treating\s+provider|therapist)\s*:\s*(.+)$/im,
  facility: /^\s*(?:facility|hospital|clinic|location)\s*:\s*(.+)$/im,
  total: /^\s*(?:total\s+billed|total\s+charges|balance\s+billed|total)\s*:?\s*\$\s?([\d,]+(?:\.\d{2})?)/im,
}
const CATEGORIES: [string, string[]][] = [
  ["Emergency Care", ["emergency", "ambulance", " ed ", "trauma"]],
  ["Surgical Procedure", ["operative", "surgery", "surgical", "fusion", "discectomy"]],
  ["Diagnostic Imaging", ["mri", "ct scan", "x-ray", "radiology", "imaging"]],
  ["Interventional Pain Management", ["epidural", "injection", "nerve block", "pain management"]],
  ["Physical Therapy & Rehab", ["physical therapy", "rehab", "therapeutic exercise"]],
  ["Hospital Inpatient", ["admission", "inpatient", "discharge summary"]],
  ["Pharmacy & Medical Devices", ["pharmacy", "prescription", "durable medical", "brace"]],
  ["Specialist Consultation", ["consult", "neurology", "orthopedic", "specialist"]],
]

export type ChronologyEvent = {
  id: string
  date: string
  provider: string
  facility: string
  category: string
  narrative: string
  icd10: string[]
  cpt: string[]
  billed: number
  page: number
  quote: string
  flag: string | null
}

function parseDate(text: string): string | null {
  const iso = ISO_DATE.exec(text)
  const us = US_DATE.exec(text)
  if (iso && (!us || iso.index < us.index)) return iso[0]
  if (us) {
    const [m, d, y] = [Number(us[1]), Number(us[2]), Number(us[3])]
    const dt = new Date(Date.UTC(y, m - 1, d))
    if (dt.getUTCMonth() !== m - 1) return null
    return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`
  }
  return null
}

function categorize(text: string): string {
  const lowered = ` ${text.toLowerCase()} `
  for (const [cat, words] of CATEGORIES) if (words.some((w) => lowered.includes(w))) return cat
  return "Other"
}

export function extract(pageNumber: number, pageText: string): ChronologyEvent[] {
  const segments = pageText.split(/^(?=\s*(?:date\s+of\s+service|admission\s+date)\s*:)/im).filter((s) => s.trim())
  const events: ChronologyEvent[] = []
  for (const segment of segments) {
    const date = parseDate(segment)
    const provider = FIELDS.provider.exec(segment)
    if (!date || !provider) continue
    const facility = FIELDS.facility.exec(segment)
    const lines = segment.split("\n").map((l) => l.trim()).filter(Boolean)
    const cpt = [...new Set(lines.map((l) => CPT.exec(l)?.[1]).filter((c): c is string => Boolean(c)))]
    const icd10: string[] = []
    for (const ln of lines) {
      // Upstream uses \b(icd|diagnos|dx)\b, which misses a line that starts "Diagnosis:"
      if (/\b(icd|diagnos\w*|dx)\b/i.test(ln)) for (const m of ln.matchAll(ICD10)) if (!icd10.includes(m[1])) icd10.push(m[1])
    }
    let billed: number
    let quote: string
    const total = FIELDS.total.exec(segment)
    if (total) {
      billed = Number(total[1].replace(/,/g, ""))
      quote = total[0].trim()
    } else {
      const charges = lines.filter((l) => CPT.test(l) && MONEY.test(l))
      billed = Math.round(charges.reduce((sum, l) => sum + Number((MONEY.exec(l) as RegExpExecArray)[1].replace(/,/g, "")), 0) * 100) / 100
      quote = charges[0] ?? lines[0]
    }
    const narrative = lines
      .filter((l) => !Object.values(FIELDS).some((re) => re.test(l)) && !/^(date\s+of\s+service|admission\s+date)\s*:/i.test(l))
      .join(" ")
    events.push({
      id: `EVT-P${pageNumber}-${String(events.length + 1).padStart(2, "0")}`,
      date, provider: provider[1].trim(), facility: facility ? facility[1].trim() : "Unknown Facility",
      category: categorize(segment), narrative, icd10, cpt, billed, page: pageNumber, quote, flag: null,
    })
  }
  return events
}

// ---- Source verification -------------------------------------------------------------------

const norm = (t: string) => t.replace(/\s+/g, " ").trim().toLowerCase()

function amountOnPage(amount: number, pageText: string): boolean {
  const cents = [...pageText.matchAll(MONEY_ALL)].map((m) => Math.round(Number(m[1].replace(/,/g, "")) * 100))
  const target = Math.round(amount * 100)
  for (let start = 0; start < cents.length; start++) {
    let running = 0
    for (const v of cents.slice(start)) {
      running += v
      if (running === target) return true
      if (running > target) break
    }
  }
  return false
}

export function verify(event: ChronologyEvent, pageText: string): ChronologyEvent {
  const reasons: string[] = []
  if (!norm(pageText).includes(norm(event.quote))) reasons.push("Citation quote not found verbatim on cited page")
  if (event.billed > 0 && !amountOnPage(event.billed, pageText)) {
    reasons.push(`Billed amount $${event.billed.toLocaleString("en-US", { minimumFractionDigits: 2 })} does not appear on cited page`)
  }
  return { ...event, flag: reasons.length ? reasons.join("; ") : null }
}

// ---- Audit chain ---------------------------------------------------------------------------

export type AuditEntry = { at: string; actor: string; action: string; prev: string; hash: string }

async function sha256(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("")
}

export async function appendAudit(chain: AuditEntry[], actor: string, action: string, at: string): Promise<AuditEntry[]> {
  const prev = chain.length ? chain[chain.length - 1].hash : "0".repeat(64)
  const hash = await sha256(`${prev}|${at}|${actor}|${action}`)
  return [...chain, { at, actor, action, prev, hash }]
}

/** Recomputes every link; returns the index of the first entry that doesn't verify, or -1. */
export async function verifyChain(chain: AuditEntry[]): Promise<number> {
  let prev = "0".repeat(64)
  for (let i = 0; i < chain.length; i++) {
    const e = chain[i]
    if (e.prev !== prev || (await sha256(`${prev}|${e.at}|${e.actor}|${e.action}`)) !== e.hash) return i
    prev = e.hash
  }
  return -1
}
