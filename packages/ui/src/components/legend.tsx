import type * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const legendVariants = cva("text-muted-foreground", {
  variants: {
    size: {
      // The tiny caption under a key.
      micro: "type-micro",
      // The label on a plate.
      label: "type-label",
    },
  },
  defaultVariants: { size: "micro" },
})

function Legend({
  size,
  className,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof legendVariants>) {
  return (
    <span
      data-slot="legend"
      className={cn(legendVariants({ size }), className)}
      {...props}
    />
  )
}

// A thin bracket under a group of controls, with one legend for all of them.
function LegendBracket({
  label,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { label: React.ReactNode }) {
  return (
    <div
      data-slot="legend-bracket"
      className={cn("inline-flex flex-col items-stretch gap-1", className)}
      {...props}
    >
      {children}
      <span
        aria-hidden
        className="h-1.5 border-x border-b border-muted-foreground/60"
      />
      <Legend className="text-center">{label}</Legend>
    </div>
  )
}

// The same bracket turned on its side, for a group of rows. Put it to the left
// of the rows it names. It is only a picture: name the group for assistive
// technology yourself, for example with a rowgroup's aria-label.
function LegendRail({
  label,
  className,
  ...props
}: React.ComponentProps<"div"> & { label: React.ReactNode }) {
  return (
    <div
      aria-hidden
      data-slot="legend-rail"
      className={cn(
        "flex w-6 shrink-0 items-stretch justify-between",
        className
      )}
      {...props}
    >
      <Legend className="rotate-180 self-center [writing-mode:vertical-rl]">
        {label}
      </Legend>
      <span className="w-1.5 border-y border-l border-muted-foreground/60" />
    </div>
  )
}

export { Legend, LegendBracket, LegendRail, legendVariants }
