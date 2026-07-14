import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  Activity,
  Gauge,
  BarChart3,
  Settings,
  Zap,
  Menu,
  X,
  Home,
  ChevronRight,
} from 'lucide-react'
import { cn } from '../../lib/utils'

const nav = [
  { to: '/app', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/app/bills', label: 'Bills', icon: FileText },
  { to: '/app/payments', label: 'Payments', icon: CreditCard },
  { to: '/app/usage', label: 'Usage', icon: Activity },
  { to: '/app/meters', label: 'Meters', icon: Gauge },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/settings', label: 'Settings', icon: Settings },
]

export function AppLayout() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const NavItems = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="flex flex-col gap-1 px-3">
      {nav.map(({ to, end, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
              isActive
                ? 'bg-volt-500/15 text-volt-300 shadow-inner shadow-volt-500/10'
                : 'text-ink-400 hover:bg-ink-800/80 hover:text-ink-100'
            )
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                size={18}
                className={cn(
                  'shrink-0 transition-colors',
                  isActive ? 'text-volt-400' : 'text-ink-500 group-hover:text-ink-300'
                )}
              />
              <span className="flex-1">{label}</span>
              {isActive && (
                <ChevronRight size={14} className="text-volt-500/60" />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="flex min-h-screen bg-ink-950">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-ink-800/80 bg-ink-900/50">
        <div className="flex items-center gap-2.5 px-5 py-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-volt-400 to-volt-600 shadow-lg shadow-volt-500/30">
            <Zap size={18} className="text-ink-950" fill="currentColor" />
          </div>
          <div>
            <p className="font-bold text-ink-50 tracking-tight">VoltTrack</p>
            <p className="text-[11px] text-ink-500">Electric Bill Manager</p>
          </div>
        </div>
        <NavItems />
        <div className="mt-auto p-4">
          <button
            onClick={() => navigate('/')}
            className="flex w-full items-center gap-2 rounded-xl border border-ink-800 px-3 py-2.5 text-sm text-ink-400 hover:bg-ink-800/60 hover:text-ink-200 transition-colors cursor-pointer"
          >
            <Home size={16} />
            Back to site
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-ink-800/80 bg-ink-950/90 px-4 py-3 backdrop-blur-xl lg:px-8">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden rounded-lg p-2 text-ink-300 hover:bg-ink-800 cursor-pointer"
              onClick={() => setOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div className="lg:hidden flex items-center gap-2">
              <Zap size={18} className="text-volt-400" fill="currentColor" />
              <span className="font-bold text-ink-50">VoltTrack</span>
            </div>
            <p className="hidden lg:block text-sm text-ink-400">
              Manage bills, usage & payments in one place
            </p>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-ink-950/70 backdrop-blur-sm lg:hidden"
              onClick={() => setOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-ink-800 bg-ink-900 lg:hidden"
            >
              <div className="flex items-center justify-between px-5 py-5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-volt-400 to-volt-600">
                    <Zap size={18} className="text-ink-950" fill="currentColor" />
                  </div>
                  <span className="font-bold text-ink-50">VoltTrack</span>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-2 text-ink-400 hover:bg-ink-800 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
              <NavItems onNavigate={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
