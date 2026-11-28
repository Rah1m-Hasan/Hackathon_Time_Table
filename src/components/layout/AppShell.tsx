'use client'

import { Suspense, useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { X } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { IconButton } from '@/components/ui/IconButton'
import { ToastProvider } from '@/components/ui/Toast'
import { HackathonFormProvider } from '@/components/hackathons/HackathonFormProvider'
import { cn } from '@/lib/utils'

const COLLAPSE_KEY = 'sidebar-collapsed'

/**
 * A neutral placeholder for the sidebar while it resolves the current route.
 * The sidebar reads the query string to work out which tab is active, so it
 * has to be inside a Suspense boundary.
 */
function SidebarFallback({ collapsed }: { collapsed: boolean }) {
  return (
    <div
      className={cn(
        'flex h-full flex-col gap-4 border-r border-hairline bg-surface px-3 py-4',
        collapsed ? 'w-[68px]' : 'w-[248px]',
      )}
      aria-hidden
    >
      <div className="h-6 w-24 animate-pulse rounded-md bg-surface-sunken" />
      {[0, 1, 2].map((index) => (
        <div key={index} className="h-8 w-full animate-pulse rounded-control bg-surface-sunken" />
      ))}
    </div>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Restore the collapsed preference after mount so the server and client
  // render the same markup.
  useEffect(() => {
    setCollapsed(localStorage.getItem(COLLAPSE_KEY) === 'true')
  }, [])

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setDrawerOpen(false)
  }, [pathname])

  // Lock scrolling while the drawer is open.
  useEffect(() => {
    if (!drawerOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [drawerOpen])

  const toggleCollapse = () => {
    setCollapsed((current) => {
      localStorage.setItem(COLLAPSE_KEY, String(!current))
      return !current
    })
  }

  return (
    <ToastProvider>
      <HackathonFormProvider>
        <div className="flex min-h-dvh bg-canvas">
          {/* Desktop sidebar */}
          <aside
            className={cn(
              'sticky top-0 hidden h-dvh shrink-0 border-r border-hairline transition-[width] duration-200 lg:block',
              collapsed ? 'w-[68px]' : 'w-[248px]',
            )}
          >
            <Suspense fallback={<SidebarFallback collapsed={collapsed} />}>
              <Sidebar collapsed={collapsed} />
            </Suspense>
          </aside>

          {/* Mobile drawer */}
          {drawerOpen ? (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div
                className="absolute inset-0 bg-[rgb(11_13_16/0.45)] animate-fade-in"
                onClick={() => setDrawerOpen(false)}
                aria-hidden
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Navigation"
                className="absolute inset-y-0 left-0 w-[264px] border-r border-hairline shadow-[var(--shadow-modal)] animate-slide-up"
              >
                <div className="relative h-full">
                  <IconButton
                    label="Close navigation"
                    onClick={() => setDrawerOpen(false)}
                    className="absolute top-3 right-2 z-10"
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                  </IconButton>
                  <Suspense fallback={<SidebarFallback collapsed={false} />}>
                    <Sidebar collapsed={false} onNavigate={() => setDrawerOpen(false)} />
                  </Suspense>
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar
              collapsed={collapsed}
              onToggleCollapse={toggleCollapse}
              onOpenDrawer={() => setDrawerOpen(true)}
            />
            <main id="main" className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6">
              {children}
            </main>
          </div>
        </div>
      </HackathonFormProvider>
    </ToastProvider>
  )
}
