import { type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

interface Props {
  children: ReactNode
  className?: string
  hover?: boolean
  delay?: number
}

export function Card({ children, className, hover = false, delay = 0 }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={cn(
        'rounded-2xl border border-ink-700/60 bg-ink-900/80 p-5 shadow-xl shadow-black/20',
        hover &&
          'transition-all duration-300 hover:border-volt-500/30 hover:shadow-volt-500/5 hover:-translate-y-0.5',
        className
      )}
    >
      {children}
    </motion.div>
  )
}

export function StatCard({
  label,
  value,
  sub,
  icon,
  accent = 'volt',
  delay = 0,
}: {
  label: string
  value: string
  sub?: string
  icon: ReactNode
  accent?: 'volt' | 'amber' | 'emerald' | 'rose' | 'sky'
  delay?: number
}) {
  const accents = {
    volt: 'from-volt-500/20 to-transparent text-volt-400',
    amber: 'from-amber-500/20 to-transparent text-amber-400',
    emerald: 'from-emerald-500/20 to-transparent text-emerald-400',
    rose: 'from-rose-500/20 to-transparent text-rose-400',
    sky: 'from-sky-500/20 to-transparent text-sky-400',
  }

  return (
    <Card delay={delay} hover className="relative overflow-hidden">
      <div
        className={cn(
          'absolute inset-0 bg-gradient-to-br opacity-60 pointer-events-none',
          accents[accent]
        )}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-ink-400 font-medium">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-ink-50">
            {value}
          </p>
          {sub && <p className="mt-1 text-xs text-ink-500">{sub}</p>}
        </div>
        <div
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-xl bg-ink-800/80',
            accents[accent].split(' ').pop()
          )}
        >
          {icon}
        </div>
      </div>
    </Card>
  )
}
