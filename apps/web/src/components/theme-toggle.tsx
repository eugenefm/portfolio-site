"use client"

import * as React from "react"

import { Toggle } from "@ui-sdk/react/toggle"

import { MoonIcon, SunIcon } from "lucide-react"

import { buttonVariants } from "@workspace/ui/components/button"

import { THEME_KEY } from "@/lib/theme"

// The `dark` class on <html> is the source of truth. The inline script in the
// document head sets it, and this reads it, so the two can't disagree.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  })
  return () => observer.disconnect()
}

const isDark = () => document.documentElement.classList.contains("dark")
const isDarkOnServer = () => false

function ThemeToggle() {
  const dark = React.useSyncExternalStore(subscribe, isDark, isDarkOnServer)

  const apply = (next: boolean) => {
    const system = matchMedia("(prefers-color-scheme: dark)").matches
    try {
      // Choosing what the system already says goes back to following it.
      if (next === system) {
        localStorage.removeItem(THEME_KEY)
      } else {
        localStorage.setItem(THEME_KEY, next ? "dark" : "light")
      }
    } catch {
      // Storage can be blocked. The choice still applies for this visit.
    }
    document.documentElement.classList.toggle("dark", next)
  }

  return (
    <Toggle
      pressed={dark}
      onPressedChange={apply}
      aria-label="Dark mode"
      className={buttonVariants({ variant: "secondary", size: "icon" })}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </Toggle>
  )
}

export { ThemeToggle }
