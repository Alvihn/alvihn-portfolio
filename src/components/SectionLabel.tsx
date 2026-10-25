// HUD strip across the top of each section module: index, name and a live status light.
export function SectionLabel({ index, children, status = "ONLINE" }: { index: string; children: React.ReactNode; status?: string }) {
  return (
    <div className="module-bar mono" aria-hidden="true">
      <span className="module-bar__index">MOD.{index}</span>
      <span className="module-bar__name">{children}</span>
      <span className="module-bar__rule" />
      <span className="module-bar__status"><i />{status}</span>
    </div>
  )
}
