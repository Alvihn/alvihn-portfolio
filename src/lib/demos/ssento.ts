// A browser re-creation of how the Ssento expense app counts money (the app is a private project).
// Messages are parsed by the public SMS Money Parser library; deciding what counts as spending,
// income or a transfer between your own accounts is re-created here. All messages are made up.

import { SmsParser } from "./smsparser"
import templates from "./sms-templates.json"

export const parser = SmsParser.fromTemplates(templates as unknown[] as never[])

export type Sms = { sender: string; body: string; receivedAt: string }
export type Counted = "Spending" | "Income" | "Transfer" | "Needs review"
export type Row = {
  sms: Sms
  amount: number
  fee: number
  account: string
  label: string
  counted: Counted
  category: string
  why: string
}

// Your own lines and accounts. A send to one of these is a transfer, not spending.
export const MY_ACCOUNTS: Record<string, string> = {
  "256770000002": "Your MTN line",
  "256700000002": "Your Airtel line",
}

const ACCOUNT_NAMES: Record<string, string> = {
  AIRTEL_MONEY: "Airtel Money", MTN_MOMO: "MTN MoMo", PEARL_BANK: "Pearl Bank", PREPAID_CARD: "Prepaid card",
}

export const SAMPLE_WEEK: Sms[] = [
  { sender: "PearlBank", receivedAt: "Mon 08:02", body: "CR: Salary/Direct Credit of UGX 1,200,000. Bal UGX 1,450,000. Date:14-12-2026" },
  { sender: "MTNMobMoney", receivedAt: "Mon 12:40", body: "You have paid UGX 18,500 to SUPERMARKET. Fee: UGX 0, Tax: UGX 0. New balance: UGX 81,500. ID: 52345678." },
  { sender: "AirtelMoney", receivedAt: "Mon 19:15", body: "SENT UGX 50,000 to DEMO USER on 256770000002. Fee UGX 500.0 Bal UGX 149,500. TID 113143715999. Send using MyAirtel App" },
  { sender: "MTNMobMoney", receivedAt: "Mon 19:16", body: "You have received UGX 50000 from DEMO USER . on 2026-12-14 19:15:58. fee:0. Reason: . New balance: UGX 131500. ID: 72512339001. Dial *165# or use the MoMo app" },
  { sender: "MTN", receivedAt: "Tue 07:30", body: "You have successfully subscribed to Daily_2.5GB_1day and charged 2000 shs." },
  { sender: "AirtelMoney", receivedAt: "Tue 13:05", body: "PAID.TID 126576005999. UGX 7,000 to BUSINESS Charge UGX 0. Bal UGX 142,500. 15-December-2026 13:05" },
  { sender: "MTNMobMoney", receivedAt: "Wed 17:51", body: "You have withdrawn UGX 40,000 on 2026-12-16 17:51:02. Fee: UGX 880, Tax: UGX 200. New balance: UGX 87,420. Download MoMo App" },
  { sender: "AirtelMoney", receivedAt: "Thu 09:12", body: "RECEIVED. TID 115228403999. UGX 25,000 from 700000011, SARAH NAMULI. Bal UGX 167,500." },
  { sender: "MTNMobMoney", receivedAt: "Thu 21:08", body: "UEDCL has received UGX 30,000 for Ref: 10000000001 .Light Token: 11112222333344445555, APC : APCUG000000000000001 for HOME METER. 2026-12-17 21:08:27" },
  { sender: "0772000111", receivedAt: "Fri 10:00", body: "You have received UGX 450000 from MTN MOMO REFUND . on 2026-12-18 09:59:01. fee:0. Reason: . New balance: UGX 520000. ID: 72512339555. Dial *165#" },
  { sender: "MTNMobMoney", receivedAt: "Fri 18:30", body: "Y'ello. Your weekly MoMo statement is ready. You spent UGX 96,000 this week." },
  { sender: "AirtelMoney", receivedAt: "Sat 11:20", body: "SENT UGX 20,000 to MAMA on 256700000099. Fee UGX 500.0 Bal UGX 146,500. TID 113143716111. Send using MyAirtel App" },
]

const CATEGORY_BY_KIND: Record<string, string> = {
  BUNDLE_PURCHASE: "Data & airtime", AIRTIME_PURCHASE: "Data & airtime", MERCHANT_PAYMENT: "Shopping",
  BILL_PAYMENT: "Bills", CASH_WITHDRAWAL: "Cash", SALARY: "Salary", P2P_SEND: "People", P2P_RECEIVE: "People",
}

export function countWeek(messages: Sms[]): Row[] {
  const rows: Row[] = []
  for (const sms of messages) {
    const r = parser.parse(sms.sender, sms.body)
    if (!r.parsed) {
      if (r.reason === "UNVERIFIED_SENDER") {
        rows.push({ sms, amount: 0, fee: 0, account: "?", label: "Looks like a payment message", counted: "Needs review", category: "-",
          why: r.senderIsPhoneNumber
            ? "The wording copies a provider, but it came from a personal phone number. Providers never send from those, so it's treated as a likely scam and not counted."
            : "The wording matches a known format, but the sender isn't one the provider uses. It waits for you to confirm." })
      } else if (/\b(?:UGX|shs?)\s?[\d,]+|\b[\d,]+\s?shs?\b/i.test(sms.body)) {
        rows.push({ sms, amount: 0, fee: 0, account: "?", label: "Unknown format", counted: "Needs review", category: "-",
          why: "It mentions money but matches no template, so it's grouped in the review inbox instead of being guessed at." })
      }
      continue
    }
    const amount = Number(r.amount)
    const fee = Number(r.fee) + Number(r.tax)
    const account = ACCOUNT_NAMES[r.account] ?? r.account
    const ownTarget = r.counterpartyRef ? MY_ACCOUNTS[r.counterpartyRef] : undefined
    const kindName = r.kind.replaceAll("_", " ").toLowerCase()
    const label = r.counterparty ?? kindName.charAt(0).toUpperCase() + kindName.slice(1)
    let counted: Counted
    let why: string
    if (ownTarget) {
      counted = "Transfer"
      why = `Sent to ${ownTarget.toLowerCase()}, so it moves money between your accounts. Only the fee counts as spending.`
    } else if (r.direction === "CREDIT" && rows.some((x) => x.counted === "Transfer" && x.amount === amount && x.account !== account)) {
      counted = "Transfer"
      why = "Matches a transfer you just sent from another of your accounts, so it isn't income."
    } else if (r.direction === "CREDIT") {
      counted = "Income"
      why = `Money in to ${account}.`
    } else {
      counted = "Spending"
      why = r.kind === "CASH_WITHDRAWAL" ? "Cash out counts as spending, plus the fee and tax." : `Money out of ${account}.`
    }
    rows.push({ sms, amount, fee, account, label, counted, category: counted === "Transfer" ? "Transfer" : CATEGORY_BY_KIND[r.kind] ?? "Other", why })
  }
  return rows
}

export function summarise(rows: Row[]) {
  const spent = rows.filter((r) => r.counted === "Spending").reduce((s, r) => s + r.amount, 0)
  const fees = rows.filter((r) => r.counted !== "Needs review").reduce((s, r) => s + r.fee, 0)
  const received = rows.filter((r) => r.counted === "Income").reduce((s, r) => s + r.amount, 0)
  const moved = rows.filter((r) => r.counted === "Transfer" && r.amount > 0).reduce((s, r) => s + r.amount, 0) / 2
  const byCategory: Record<string, number> = {}
  for (const r of rows) if (r.counted === "Spending") byCategory[r.category] = (byCategory[r.category] ?? 0) + r.amount
  if (fees) byCategory["Fees & tax"] = fees
  return { spent: spent + fees, fees, received, moved, byCategory, review: rows.filter((r) => r.counted === "Needs review").length }
}
