"use client"

import { useMemo, useState } from "react"
import { SmsParser } from "@/lib/demos/smsparser"
import templates from "@/lib/demos/sms-templates.json"

const parser = SmsParser.fromTemplates(templates as unknown[] as never[])

// Anonymised samples from the library's public test corpus, plus one look-alike scam
const PRESETS = [
  { name: "M-PESA receive (Kenya)", sender: "MPESA", body: "TLA1B2C3D4 Confirmed.You have received Ksh1,500.00 from JOHN KAMAU 0722***712 on 14/3/26 at 9:41 AM New M-PESA balance is Ksh3,250.50. Earn interest daily on Ziidi MMF." },
  { name: "Airtel Money send (Uganda)", sender: "AirtelMoney", body: "SENT UGX 16,000 to JANE DOE on 256700000001. Fee UGX 500.0 Bal UGX 105,256. TID 112655268771. Send using MyAirtel App" },
  { name: "MTN cash withdrawal (Uganda)", sender: "MTNMobMoney", body: "You have withdrawn UGX 30,000 on 2026-06-21 13:33:43. Fee: UGX 880, Tax: UGX 150. New balance: UGX 49260.2. Download MoMo App" },
  { name: "MTN MoMo payment (Ghana)", sender: "MobileMoney", body: "Payment received for GHS 36.00 from KWESI ANNAN Current Balance: GHS 36.00 . Available Balance: GHS 36.00. Reference: Rent. Transaction ID: 51200000001. TRANSACTION FEE: 0.00" },
  { name: "Card purchase in USD", sender: "PrepaidCard", body: "SUCCESS! TID #886103 USD 20.00 STREAMBOX* SUB from your  card *0000 has been approved on 06-07-2026 00:37. Charge USD 20.00 Bal: 69,711.00." },
  { name: "Look-alike from a phone number", sender: "+254711000222", body: "TLA9Z8Y7X6 Confirmed.You have received Ksh35,000.00 from SAFARICOM REFUNDS 0722***000 on 14/3/26 at 9:41 AM New M-PESA balance is Ksh35,120.00." },
]

const FIELDS: [string, string][] = [
  ["kind", "Kind"], ["direction", "Direction"], ["amount", "Amount"], ["currency", "Currency"], ["fee", "Fee"], ["tax", "Tax"],
  ["counterparty", "Counterparty"], ["counterpartyRef", "Counterparty ref"], ["providerTxnId", "Transaction ID"],
  ["balanceAfter", "Balance after"], ["date", "Date"], ["time", "Time"], ["templateId", "Template"],
]

export function SmsParserDemo() {
  const [sender, setSender] = useState(PRESETS[0].sender)
  const [body, setBody] = useState(PRESETS[0].body)
  const result = useMemo(() => parser.parse(sender.trim(), body), [sender, body])

  return (
    <div className="demo">
      <div className="demo-presets" role="group" aria-label="Sample messages">
        {PRESETS.map((p) => (
          <button key={p.name} type="button" className={p.body === body && p.sender === sender ? "is-active" : ""}
            onClick={() => { setSender(p.sender); setBody(p.body) }}>{p.name}</button>
        ))}
      </div>

      <div className="demo-split">
        <div className="demo-panel">
          <p className="demo-panel__label mono">MESSAGE</p>
          <label className="demo-field">
            <span>Sender ID</span>
            <input value={sender} onChange={(e) => setSender(e.target.value)} spellCheck={false} />
          </label>
          <label className="demo-field">
            <span>SMS text</span>
            <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={7} spellCheck={false} />
          </label>
          <p className="demo-hint">Edit the text or the sender. Try changing the sender to a phone number.</p>
        </div>

        <div className="demo-panel" aria-live="polite">
          <p className="demo-panel__label mono">RESULT</p>
          {result.parsed ? (
            <>
              <p className="demo-status demo-status--ok">Parsed</p>
              <dl className="demo-dl">
                {FIELDS.map(([key, label]) => result[key] != null && result[key] !== "" && (
                  <div key={key}><dt>{label}</dt><dd className="mono">{String(result[key])}</dd></div>
                ))}
              </dl>
            </>
          ) : result.reason === "UNVERIFIED_SENDER" ? (
            <>
              <p className="demo-status demo-status--warn">Not counted: untrusted sender</p>
              <p className="demo-copy">
                The wording matches <code>{result.matchedTemplateId}</code>, but this sender isn&apos;t one the provider uses.
                {result.senderIsPhoneNumber && " It came from a personal phone number, which is the usual sign of a scam."}
              </p>
            </>
          ) : (
            <>
              <p className="demo-status">No template matched</p>
              <p className="demo-copy">The library doesn&apos;t guess. In an app, this message would go to a review inbox, where a new template can be drafted from it.</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
