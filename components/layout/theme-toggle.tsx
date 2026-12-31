"use client"

import { useTheme } from "next-themes"
import { useSyncExternalStore } from "react"
import { MoonIcon, SunIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

/** True after hydration — avoids hydration mismatches for theme-dependent UI */
const emptySubscribe = () => () => {}
const useMounted = () =>
  useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()

  const isDark = mounted && resolvedTheme === "dark"

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="text-muted-foreground hover:text-foreground"
    >
      {/* Render a hidden icon pre-mount to avoid a hydration mismatch */}
      {mounted && isDark ? (
        <MoonIcon />
      ) : (
        <SunIcon className={mounted ? "" : "opacity-0"} />
      )}
    </Button>
  )
}
