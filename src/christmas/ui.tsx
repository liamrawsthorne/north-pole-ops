import { useCallback, useState, type ReactNode } from "react"

import type { PageId } from "@/lib/routes"

export const FOLIOS: { id: PageId; numeral: string; title: string; who: string }[] = [
  { id: "wishline", numeral: "I", title: "Wishline", who: "wishes received from families" },
  { id: "nice-notes", numeral: "II", title: "Nice notes", who: "the kindness book" },
  { id: "workshop", numeral: "III", title: "Workshop board", who: "the workshop day book" },
  { id: "doorstep", numeral: "IV", title: "Doorstep notes", who: "instructions for Santa" },
  { id: "sleigh-ops", numeral: "V", title: "Sleigh ops", who: "the flight log" },
  { id: "boxing-day", numeral: "VI", title: "Boxing Day desk", who: "returns and thanks" },
]

export function folioFor(id: PageId) {
  return FOLIOS.find((f) => f.id === id)
}

export function HollySprig({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.8} viewBox="0 0 50 40" aria-hidden="true">
      <path
        d="M24 22 L20 14 L15 16 L13 10 L8 12 L6 6 L2 12 L6 16 L4 22 L10 22 L12 28 L17 25 Z"
        fill="#2f5a3a"
      />
      <path
        d="M26 22 L32 16 L36 20 L40 15 L44 19 L48 15 L48 22 L44 24 L45 30 L39 28 L36 33 L32 28 Z"
        fill="#22432b"
      />
      <circle cx="24" cy="26" r="4" fill="#9b2a22" />
      <circle cx="30" cy="29" r="3.6" fill="#7c1f19" />
      <circle cx="21" cy="31" r="3.4" fill="#9b2a22" />
    </svg>
  )
}

export function Star({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5l2.8 6.1 6.7.7-5 4.5 1.4 6.6L12 17l-5.9 3.4 1.4-6.6-5-4.5 6.7-.7z" fill="currentColor" />
    </svg>
  )
}

export function Tick({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 13l4 4L19 7" />
    </svg>
  )
}

export function Postmark({ date = new Date() }: { date?: Date }) {
  const day = date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })
  return (
    <div className="postmark" aria-hidden="true">
      <span>North Pole</span>
      <span>{day}</span>
      <span>{date.getFullYear()}</span>
    </div>
  )
}

export function Folio({ id, title, sub, children }: { id: PageId; title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  const f = folioFor(id)
  return (
    <header className="folio">
      <div>
        <p className="folio-label">{f ? `Folio ${f.numeral} · ${f.title}` : "Contents"}</p>
        <h2>{title}</h2>
        {sub && <p className="folio-sub">{sub}</p>}
      </div>
      {children && <div className="folio-aside">{children}</div>}
    </header>
  )
}

// A line that says what just happened, stamped, and read out by screen readers.
export function useReceipt() {
  const [message, setMessage] = useState("")
  const note = useCallback((text: string) => setMessage(text), [])
  const receipt = (
    <p className="receipt" role="status" aria-live="polite">
      {message && (
        <>
          <span className="stamp stamp-green">Noted</span>
          <span>{message}</span>
        </>
      )}
    </p>
  )
  return [receipt, note] as const
}

export function StampToggle({
  label,
  value,
  onChange,
}: {
  label: string
  value: "santa" | "family"
  onChange: (v: "santa" | "family") => void
}) {
  return (
    <div className="stamps" role="group" aria-label={label}>
      <button type="button" className="stamp-button" aria-pressed={value === "santa"} onClick={() => onChange("santa")}>
        Santa
      </button>
      <button type="button" className="stamp-button family" aria-pressed={value === "family"} onClick={() => onChange("family")}>
        Family
      </button>
    </div>
  )
}
