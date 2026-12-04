import type * as React from "react"
import { cn } from "cn"

type EqualizerProps = Omit<React.ComponentProps<"div">, "children"> & {
  // One bar each, from 0 (silent) to 1 (full).
  levels: readonly number[]
  // How many lamps tall each bar is.
  segments?: number
}

// Bars of lamps that rise and fall. Put it on the black glass. It is a picture
// of the sound, so it is hidden from assistive technology: say what matters in
// text elsewhere.
function Equalizer({
  levels,
  segments = 12,
  className,
  ...props
}: EqualizerProps) {
  const lamp = 100 / segments
  // Thin dark lines across the bars cut them into lamps.
  const mask = `repeating-linear-gradient(to top, #000 0 calc(${lamp}% - 2px), transparent calc(${lamp}% - 2px) ${lamp}%)`

  return (
    <div
      data-slot="equalizer"
      aria-hidden
      className={cn("flex w-full items-stretch gap-1 self-stretch", className)}
      {...props}
    >
      {levels.map((level, index) => {
        const lit = Math.round(Math.min(1, Math.max(0, level)) * segments)
        return (
          <span
            key={index}
            data-slot="equalizer-bar"
            data-lit={lit}
            className="relative min-w-0 flex-1 bg-display-dim"
            style={{ maskImage: mask, WebkitMaskImage: mask }}
          >
            <span
              className="absolute inset-x-0 bottom-0 bg-signal"
              style={{ height: `${(lit / segments) * 100}%` }}
            />
          </span>
        )
      })}
    </div>
  )
}

export { Equalizer }
