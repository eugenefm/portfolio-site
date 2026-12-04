import type * as React from "react"
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { cn } from "cn"

// A plate: a hairline-edged region on the page. Same color as the page; the
// border does the separating.
function Panel({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="panel"
      className={cn(
        "rounded-xl border bg-card text-card-foreground",
        className
      )}
      {...props}
    />
  )
}

function PanelHeader({ className, ...props }: React.ComponentProps<"header">) {
  return (
    <header
      data-slot="panel-header"
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    />
  )
}

// A wide, light title. An h2 by default; pass `render={<h1 />}` for a page title.
function PanelTitle({
  className,
  render,
  ...props
}: React.ComponentProps<"h2"> & { render?: RenderProp }) {
  return renderElement(
    "h2",
    mergeProps(
      { "data-slot": "panel-title" },
      { className: cn("type-display", className) },
      props
    ),
    render
  )
}

export { Panel, PanelHeader, PanelTitle }
