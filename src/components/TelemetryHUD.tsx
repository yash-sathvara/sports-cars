interface TelemetryHUDProps {
  progress: number
}

function getTelemetryDisplay(progress: number): {
  value: number
  unit: string
  sublabel: string
} {
  if (progress < 0.45) {
    // 808 -> 367
    const t = Math.max(0, Math.min(1, (progress - 0.18) / 0.27))
    return {
      value: Math.round(808 + (367 - 808) * t),
      unit: 'HP',
      sublabel: 'SHEIKH ZAYED CORRIDOR',
    }
  }
  if (progress < 0.72) {
    // 367 -> 198
    const t = (progress - 0.45) / 0.27
    return {
      value: Math.round(367 + (198 - 367) * t),
      unit: 'KM/H',
      sublabel: 'CHIRON SUPER SPORT',
    }
  }
  // 198 -> 123
  const t = Math.min(1, (progress - 0.72) / 0.28)
  return {
    value: Math.round(198 + (123 - 198) * t),
    unit: 'MIN',
    sublabel: 'CONCIERGE DISPATCH',
  }
}

export function TelemetryHUD({ progress }: TelemetryHUDProps) {
  const { value, unit, sublabel } = getTelemetryDisplay(progress)
  const formattedValue = String(value).padStart(3, '0')

  // Fade in telemetry counter after Beat 1's "FROM AIRPORT TO DRIVER'S SEAT" exits
  const hudOpacity = Math.max(0, Math.min(1, (progress - 0.18) / 0.08))

  return (
    <div
      className="pointer-events-none absolute bottom-6 left-6 z-30 transition-opacity duration-200 sm:bottom-9 sm:left-10 md:left-14"
      style={{ opacity: hudOpacity }}
    >
      <div className="flex flex-col gap-1">
        <span className="font-mono text-[10px] tracking-[0.26em] text-white/55 uppercase">
          {sublabel}
        </span>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-4xl sm:text-5xl font-extrabold leading-none tracking-tight text-white tabular-nums">
            {formattedValue}
          </span>
          <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-orange-400 uppercase">
            {unit}
          </span>
        </div>
      </div>
    </div>
  )
}
