'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'

const PersistentDataWorld = dynamic(
  () => import('@/components/3d/PersistentDataWorld').then((module) => module.PersistentDataWorld),
  {
    ssr: false,
    loading: () => (
      <div className="data-world" aria-hidden="true">
        <div className="data-world__fallback" />
      </div>
    ),
  },
)

export function ScrollDepth() {
  const pathname = usePathname()
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const update = () => setEnabled(desktop.matches)
    desktop.addEventListener('change', update)
    const timer = window.setTimeout(update, 1200)
    return () => {
      window.clearTimeout(timer)
      desktop.removeEventListener('change', update)
    }
  }, [])
  if (pathname.startsWith('/admin')) return null
  if (pathname === '/' && enabled) return <PersistentDataWorld />
  return <div className="data-world" aria-hidden="true"><div className="data-world__fallback" /></div>
}
