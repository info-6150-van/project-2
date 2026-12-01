import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Header } from './Header'
import { Footer } from './Footer'
import { MobileNav } from './MobileNav'
import { Toaster } from '../ui'
import { useDraftStore } from '../../store'
import { seedDrafts } from '../../data/seedDrafts'
import { authEnabled } from '../../lib/supabase'

export function Layout() {
  const loc = useLocation()
  const seed = useDraftStore((s) => s.seed)
  useEffect(() => { if (!authEnabled) seed(seedDrafts) }, [seed])
  useEffect(() => { if (!loc.hash) window.scrollTo({ top: 0 }) }, [loc.pathname, loc.hash])
  const onDark = loc.pathname === '/'
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className={onDark ? 'flex-1' : 'flex-1 pt-16 sm:pt-[72px]'}><Outlet /></main>
      <Footer />
      <MobileNav />
      <Toaster />
    </div>
  )
}
