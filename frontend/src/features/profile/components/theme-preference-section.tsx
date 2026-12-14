import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { Monitor, Moon, Sun } from "lucide-react"

import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const

export function ThemePreferenceSection() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const selectValue = theme ?? "dark"

  return (
    <div className="flex max-w-md flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <Label htmlFor="theme-appearance">Appearance</Label>
          <p className="text-sm text-muted-foreground">
            Light, dark, or match your system setting.
          </p>
        </div>

        {mounted ? (
          <Select value={selectValue} onValueChange={setTheme}>
            <SelectTrigger
              id="theme-appearance"
              className="w-full sm:w-[11rem]"
              aria-label="Color theme"
            >
              <SelectValue placeholder="Theme" />
            </SelectTrigger>
            <SelectContent align="end">
              {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
                <SelectItem key={value} value={value}>
                  <span className="flex items-center gap-2">
                    <Icon className="size-4 shrink-0 opacity-70" aria-hidden />
                    {label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <div aria-hidden className="h-8 w-full rounded-lg border border-input bg-muted/40 sm:w-[11rem]" />
        )}
    </div>
  )
}