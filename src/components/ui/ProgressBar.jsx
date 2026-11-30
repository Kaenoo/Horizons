export default function ProgressBar({
  value = 0,
  className = '',
  barClassName = '',
  height = 'h-1.5',
  label,
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100

  return (
    <div
      role={label ? 'progressbar' : undefined}
      aria-label={label}
      aria-valuemin={label ? 0 : undefined}
      aria-valuemax={label ? 100 : undefined}
      aria-valuenow={label ? Math.round(pct) : undefined}
      className={`overflow-hidden rounded-full bg-line ${height} ${className}`}
    >
      <div
        className={`h-full rounded-full bg-accent transition-all duration-300 ease-out ${barClassName}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
