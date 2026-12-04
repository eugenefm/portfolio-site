import type * as React from "react"
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

// The row of connector labels along the top of a device, as a segmented bar.
function PortStrip({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="port-strip"
      className={cn(
        "flex w-full gap-px overflow-x-auto rounded-md bg-border",
        className
      )}
      {...props}
    />
  )
}

const portStripItemVariants = cva(
  "inline-flex h-7 shrink-0 items-center justify-center px-4 type-micro whitespace-nowrap transition-colors aria-pressed:bg-signal aria-pressed:text-display aria-[current=page]:bg-signal aria-[current=page]:text-display",
  {
    variants: {
      tone: {
        light: "bg-secondary text-secondary-foreground hover:bg-accent",
        // Black glass in both themes.
        dark: "bg-display text-display-foreground hover:bg-display/85",
        // Black text: white on this orange is under 4:1.
        signal: "bg-signal text-display hover:bg-signal/90",
      },
      grow: {
        true: "flex-1",
        false: "",
      },
    },
    defaultVariants: { tone: "light", grow: false },
  }
)

// A span by default. Pass `render={<Link … />}` to make it a link.
function PortStripItem({
  className,
  tone,
  grow,
  render,
  ...props
}: React.ComponentProps<"span"> & { render?: RenderProp } & VariantProps<
    typeof portStripItemVariants
  >) {
  return renderElement(
    "span",
    mergeProps(
      { "data-slot": "port-strip-item" },
      { className: cn(portStripItemVariants({ tone, grow }), className) },
      props
    ),
    render
  )
}

export { PortStrip, PortStripItem, portStripItemVariants }
