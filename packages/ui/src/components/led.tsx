import type * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const ledVariants = cva(
  "inline-block shrink-0 rounded-full bg-foreground/20 transition-colors duration-75",
  {
    variants: {
      tone: {
        signal: "data-[on]:bg-signal",
        ink: "data-[on]:bg-foreground",
      },
      size: {
        sm: "size-1.5",
        default: "size-2",
        lg: "size-2.5",
      },
    },
    defaultVariants: { tone: "signal", size: "default" },
  }
)

type LedProps = Omit<React.ComponentProps<"span">, "children"> &
  VariantProps<typeof ledVariants> & {
    on?: boolean
    // Pass a label when the light carries meaning. Without one it is decoration.
    label?: string
  }

// A status light: flat, no glow. Off is a faint dot; on is the tone.
function Led({ on = false, tone, size, label, className, ...props }: LedProps) {
  return (
    <span
      data-slot="led"
      data-on={on ? "" : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(ledVariants({ tone, size }), className)}
      {...props}
    />
  )
}

export { Led, ledVariants }
