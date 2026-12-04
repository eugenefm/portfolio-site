import type * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// Which of the seven bars are lit for each character.
const LIT: Record<string, string> = {
  "0": "abcdef",
  "1": "bc",
  "2": "abdeg",
  "3": "abcdg",
  "4": "bcfg",
  "5": "acdfg",
  "6": "acdefg",
  "7": "abc",
  "8": "abcdefg",
  "9": "abcdfg",
  "-": "g",
  " ": "",
}

// One bar each, drawn on a 12 by 20 grid.
const BARS: Record<string, string> = {
  a: "2.3,1 3.3,0 8.7,0 9.7,1 8.7,2 3.3,2",
  b: "11,1.2 12,2.2 12,8.8 11,9.8 10,8.8 10,2.2",
  c: "11,11.2 12,12.2 12,17.8 11,18.8 10,17.8 10,12.2",
  d: "2.3,19 3.3,18 8.7,18 9.7,19 8.7,20 3.3,20",
  e: "1,11.2 2,12.2 2,17.8 1,18.8 0,17.8 0,12.2",
  f: "1,1.2 2,2.2 2,8.8 1,9.8 0,8.8 0,2.2",
  g: "2.3,10 3.3,9 8.7,9 9.7,10 8.7,11 3.3,11",
}

const segmentVariants = cva("", {
  variants: {
    tone: {
      light: "data-[on]:fill-display-foreground",
      signal: "data-[on]:fill-signal",
    },
  },
  defaultVariants: { tone: "light" },
})

function Digit({
  char,
  tone,
}: { char: string } & VariantProps<typeof segmentVariants>) {
  const lit = LIT[char] ?? ""
  return (
    <svg viewBox="0 0 12 20" className="h-full w-auto -skew-x-6" aria-hidden>
      {Object.entries(BARS).map(([bar, points]) => (
        <polygon
          key={bar}
          points={points}
          data-on={lit.includes(bar) ? "" : undefined}
          className={cn("fill-display-dim", segmentVariants({ tone }))}
        />
      ))}
    </svg>
  )
}

type SegmentDisplayProps = Omit<React.ComponentProps<"span">, "children"> &
  VariantProps<typeof segmentVariants> & {
    value: string | number
    // Pad on the left with unlit digits, so the readout keeps its width.
    digits?: number
    // Pass a label when the readout is the only place the value appears.
    // Without one it is decoration, and the value should be in text elsewhere.
    label?: string
  }

// Digits 0-9 and a minus sign, drawn as seven bars each.
function SegmentDisplay({
  value,
  digits,
  tone,
  label,
  className,
  ...props
}: SegmentDisplayProps) {
  const text = String(value).padStart(digits ?? 0, " ")
  return (
    <span
      data-slot="segment-display"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("inline-flex h-full items-center gap-[0.35em]", className)}
      {...props}
    >
      {Array.from(text).map((char, index) => (
        <Digit key={index} char={char} tone={tone} />
      ))}
    </span>
  )
}

// The black glass the digits sit behind. Dark in both themes.
function Display({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="display"
      className={cn(
        "inline-flex h-10 items-center rounded-lg bg-display px-3 py-2 text-display-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Display, SegmentDisplay }
