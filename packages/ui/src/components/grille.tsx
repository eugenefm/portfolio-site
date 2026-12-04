import type * as React from "react"
import { cn } from "cn"

// A plain dot pattern on a light ground. Decoration: give it a size.
function Grille({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      data-slot="grille"
      className={cn(
        "rounded-lg bg-muted bg-[radial-gradient(circle,var(--muted-foreground)_1px,transparent_1.6px)] bg-[length:10px_10px] bg-[position:5px_5px]",
        className
      )}
      {...props}
    />
  )
}

export { Grille }
