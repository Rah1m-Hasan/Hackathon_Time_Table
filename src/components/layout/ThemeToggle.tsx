'use client'

import { useEffect, useState } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp } from '@/lib/store/useApp'

type Theme = 'light' | 'dark' | 'system'

const OPTIONS: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

function applyTheme(theme: Theme) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const dark = theme === 'dark' || (theme === 'system' && prefersDark)
  document.documentElement.classList.toggle('dark', dark)
}

export function ThemeToggle({ className }: { className?: string }) {
  const { data, actions } = useApp()
  const [theme, setTheme] = useState<Theme>(data.settings.theme)

  // Keep the document in step with the stored preference.
  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  // Follow the OS while the preference is "system".
  useEffect(() => {
    if (theme !== 'system') return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyTheme('system')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [theme])

  const choose = (next: Theme) => {
    setTheme(next)
    localStorage.setItem('theme', next)
    void actions.saveSettings({ theme: next })
  }

  return (
    <div
      role="group"
      aria-label="Colour theme"
      className={cn(
        'inline-flex items-center gap-0.5 rounded-[var(--radius-control)] border border-hairline bg-surface-sunken p-0.5',
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const active = option.value === theme
        const Icon = option.icon
        return (
          <button
            key={option.value}
            type="button"
            aria-label={option.label}
            aria-pressed={active}
            title={option.label}
            onClick={() => choose(option.value)}
            className={cn(
              'inline-flex h-7 w-7 items-center justify-center rounded-[7px] transition-colors duration-150',
              active
                ? 'bg-surface text-ink shadow-[0_1px_2px_rgb(16_24_40/0.06)]'
                : 'text-ink-3 hover:text-ink-2',
            )}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
          </button>
        )
      })}
    </div>
  )
}
