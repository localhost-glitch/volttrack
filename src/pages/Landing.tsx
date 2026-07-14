import { useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValue,
  useMotionTemplate,
} from 'framer-motion'
import {
  Zap,
  FileText,
  CreditCard,
  Activity,
  BarChart3,
  Gauge,
  Bell,
  Shield,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  TrendingDown,
} from 'lucide-react'
import { Button } from '../components/ui/Button'

const features = [
  {
    icon: FileText,
    title: 'Bill CRUD',
    desc: 'Create, edit, track and archive electric bills with full status lifecycle.',
  },
  {
    icon: CreditCard,
    title: 'Payment History',
    desc: 'Log every payment, method, and reference. Partial pays update bills automatically.',
  },
  {
    icon: Activity,
    title: 'Usage Tracking',
    desc: 'Record kWh readings per meter and visualize consumption trends over time.',
  },
  {
    icon: Gauge,
    title: 'Multi-Meter',
    desc: 'Manage home, office, and commercial meters with custom rates per kWh.',
  },
  {
    icon: BarChart3,
    title: 'Analytics',
    desc: 'Cost breakdowns, usage charts, and period comparisons at a glance.',
  },
  {
    icon: Bell,
    title: 'Due Reminders',
    desc: 'Configurable reminders so overdue bills never sneak up on you.',
  },
]

const steps = [
  { n: '01', title: 'Add your meters', text: 'Register accounts with rates and addresses.' },
  { n: '02', title: 'Log bills & usage', text: 'Enter period totals or monthly readings.' },
  { n: '03', title: 'Record payments', text: 'Track every dollar until bills are settled.' },
  { n: '04', title: 'Optimize spend', text: 'Use analytics to cut waste and forecast costs.' },
]

function FloatingOrbs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-volt-500/20 blur-[100px]"
        animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -right-20 top-40 h-80 w-80 rounded-full bg-amber-400/15 blur-[90px]"
        animate={{ x: [0, -30, 0], y: [0, 50, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-sky-500/10 blur-[80px]"
        animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}

function EnergyBolt({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      animate={{ opacity: [1, 0.7, 1], scale: [1, 1.05, 1] }}
      transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
    </motion.svg>
  )
}

function ParallaxHero() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  const smooth = useSpring(scrollYProgress, { stiffness: 100, damping: 30 })
  const yBg = useTransform(smooth, [0, 1], [0, 200])
  const yMid = useTransform(smooth, [0, 1], [0, 120])
  const yFg = useTransform(smooth, [0, 1], [0, 60])
  const opacity = useTransform(smooth, [0, 0.6], [1, 0])
  const scale = useTransform(smooth, [0, 1], [1, 0.92])

  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const spotlight = useMotionTemplate`radial-gradient(600px circle at ${mouseX}px ${mouseY}px, rgba(34,211,238,0.12), transparent 40%)`

  const onMove = (e: React.MouseEvent) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    mouseX.set(e.clientX - rect.left)
    mouseY.set(e.clientY - rect.top)
  }

  return (
    <section
      ref={ref}
      onMouseMove={onMove}
      className="relative min-h-screen overflow-hidden"
    >
      <motion.div style={{ y: yBg }} className="absolute inset-0 hero-grid opacity-60" />
      <FloatingOrbs />
      <motion.div
        className="pointer-events-none absolute inset-0 z-10"
        style={{ background: spotlight }}
      />

      {/* Parallax decorative layers */}
      <motion.div
        style={{ y: yMid, opacity }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute left-[8%] top-[25%] h-24 w-24 rounded-2xl border border-volt-500/20 bg-volt-500/5 backdrop-blur-sm rotate-12 animate-float" />
        <div
          className="absolute right-[12%] top-[30%] h-16 w-16 rounded-full border border-amber-400/20 bg-amber-400/5"
          style={{ animationDelay: '1s' }}
        />
        <div className="absolute right-[20%] bottom-[30%] h-20 w-20 rounded-xl border border-sky-400/15 bg-sky-400/5 -rotate-6 animate-float" style={{ animationDelay: '2s' } as React.CSSProperties} />
      </motion.div>

      {/* Navbar */}
      <nav className="relative z-30 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-volt-400 to-volt-600 shadow-lg shadow-volt-500/30">
            <Zap size={20} className="text-ink-950" fill="currentColor" />
          </div>
          <span className="text-xl font-bold tracking-tight text-ink-50">VoltTrack</span>
        </div>
        <div className="hidden items-center gap-8 md:flex">
          {['Features', 'How it works', 'Pricing'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s/g, '-')}`}
              className="text-sm text-ink-400 transition hover:text-volt-300"
            >
              {item}
            </a>
          ))}
        </div>
        <Link to="/app">
          <Button size="sm" icon={<ArrowRight size={16} />}>
            Open App
          </Button>
        </Link>
      </nav>

      {/* Hero content */}
      <motion.div
        style={{ y: yFg, opacity, scale }}
        className="relative z-20 mx-auto flex max-w-6xl flex-col items-center px-6 pb-32 pt-16 text-center md:pt-24"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-volt-500/30 bg-volt-500/10 px-4 py-1.5 text-sm text-volt-300"
        >
          <Sparkles size={14} />
          Smart electric bill management
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="max-w-4xl text-5xl font-bold leading-[1.1] tracking-tight text-ink-50 md:text-7xl"
        >
          Power over your{' '}
          <span className="text-gradient">electric bills</span>
          <EnergyBolt className="ml-2 inline-block h-10 w-10 text-volt-400 md:h-14 md:w-14 align-middle" />
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-6 max-w-2xl text-lg text-ink-400 md:text-xl"
        >
          Track usage, manage payments, and visualize energy costs across every
          meter — with a dashboard built for clarity and control.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <Link to="/app">
            <Button size="lg" icon={<Zap size={18} fill="currentColor" />}>
              Launch Dashboard
            </Button>
          </Link>
          <a href="#features">
            <Button size="lg" variant="outline">
              Explore Features
            </Button>
          </a>
        </motion.div>

        {/* Floating dashboard preview */}
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.55 }}
          className="relative mt-20 w-full max-w-4xl"
        >
          <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-volt-500/20 via-amber-400/10 to-sky-500/20 blur-2xl" />
          <div className="relative overflow-hidden rounded-2xl border border-ink-700/80 bg-ink-900/90 shadow-2xl shadow-black/50 backdrop-blur">
            <div className="flex items-center gap-2 border-b border-ink-800 px-4 py-3">
              <div className="h-3 w-3 rounded-full bg-rose-500/80" />
              <div className="h-3 w-3 rounded-full bg-amber-400/80" />
              <div className="h-3 w-3 rounded-full bg-emerald-400/80" />
              <span className="ml-3 text-xs text-ink-500 font-mono">dashboard.volttrack.app</span>
            </div>
            <div className="grid gap-4 p-6 sm:grid-cols-3">
              {[
                { label: 'Total Due', value: '$383.40', color: 'text-amber-300' },
                { label: 'This Month', value: '780 kWh', color: 'text-volt-300' },
                { label: 'Paid YTD', value: '$440.75', color: 'text-emerald-300' },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 + i * 0.1 }}
                  className="rounded-xl border border-ink-700/60 bg-ink-950/60 p-4 text-left"
                >
                  <p className="text-xs text-ink-500">{s.label}</p>
                  <p className={`mt-1 text-2xl font-bold ${s.color}`}>{s.value}</p>
                </motion.div>
              ))}
            </div>
            <div className="px-6 pb-6">
              <div className="flex h-28 items-end gap-2 rounded-xl border border-ink-800 bg-ink-950/40 p-4">
                {[40, 55, 48, 70, 62, 85, 78, 90, 72, 95, 88, 100].map((h, i) => (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ delay: 1 + i * 0.05, duration: 0.5 }}
                    className="flex-1 rounded-t bg-gradient-to-t from-volt-600 to-volt-300 opacity-80"
                  />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Scroll hint */}
      <motion.div
        style={{ opacity }}
        className="absolute bottom-8 left-1/2 z-20 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex flex-col items-center gap-2 text-ink-500"
        >
          <span className="text-xs uppercase tracking-widest">Scroll</span>
          <div className="h-8 w-5 rounded-full border border-ink-600 p-1">
            <motion.div
              animate={{ y: [0, 10, 0], opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="mx-auto h-1.5 w-1.5 rounded-full bg-volt-400"
            />
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}

function FeatureSection() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [80, -80])

  return (
    <section id="features" ref={ref} className="relative py-28">
      <motion.div
        style={{ y }}
        className="pointer-events-none absolute right-0 top-20 h-64 w-64 rounded-full bg-volt-500/10 blur-[80px]"
      />
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <p className="text-sm font-medium uppercase tracking-widest text-volt-400">
            Features
          </p>
          <h2 className="mt-3 text-3xl font-bold text-ink-50 md:text-5xl">
            Everything for energy accounting
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-ink-400">
            From multi-meter CRUD to payment history and usage analytics — one
            polished workspace.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              className="group relative overflow-hidden rounded-2xl border border-ink-700/60 bg-ink-900/60 p-6 backdrop-blur"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-volt-500/0 to-volt-500/0 transition group-hover:from-volt-500/10 group-hover:to-transparent" />
              <div className="relative">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-volt-500/15 text-volt-400 transition group-hover:scale-110 group-hover:bg-volt-500/25">
                  <f.icon size={22} />
                </div>
                <h3 className="text-lg font-semibold text-ink-50">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-400">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-28">
      <div className="absolute inset-0 hero-grid opacity-30" />
      <div className="relative mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <p className="text-sm font-medium uppercase tracking-widest text-volt-400">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-bold text-ink-50 md:text-5xl">
            Four steps to full control
          </h2>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="relative rounded-2xl border border-ink-700/50 bg-ink-900/40 p-6"
            >
              <span className="font-mono text-4xl font-bold text-volt-500/30">
                {s.n}
              </span>
              <h3 className="mt-3 text-lg font-semibold text-ink-50">{s.title}</h3>
              <p className="mt-2 text-sm text-ink-400">{s.text}</p>
              {i < steps.length - 1 && (
                <div className="absolute -right-3 top-1/2 hidden h-px w-6 bg-volt-500/40 lg:block" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function StatsBand() {
  const stats = [
    { value: '100%', label: 'Client-side privacy' },
    { value: '∞', label: 'Meters & bills' },
    { value: '0$', label: 'To get started' },
    { value: '24/7', label: 'Local offline ready' },
  ]

  return (
    <section className="relative border-y border-ink-800/80 py-16">
      <div className="absolute inset-0 bg-gradient-to-r from-volt-500/5 via-transparent to-amber-400/5" />
      <div className="relative mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 md:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center"
          >
            <p className="text-4xl font-bold text-gradient md:text-5xl">{s.value}</p>
            <p className="mt-2 text-sm text-ink-400">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function Pricing() {
  return (
    <section id="pricing" className="py-28">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <p className="text-sm font-medium uppercase tracking-widest text-volt-400">
            Pricing
          </p>
          <h2 className="mt-3 text-3xl font-bold text-ink-50 md:text-5xl">
            Free forever demo
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-md overflow-hidden rounded-3xl border border-volt-500/30 bg-gradient-to-b from-ink-900 to-ink-950 p-8 shadow-2xl shadow-volt-500/10"
        >
          <div className="flex items-center gap-2 text-volt-400">
            <Shield size={18} />
            <span className="text-sm font-medium">Starter</span>
          </div>
          <p className="mt-4 text-5xl font-bold text-ink-50">
            $0<span className="text-lg font-normal text-ink-500">/mo</span>
          </p>
          <p className="mt-2 text-sm text-ink-400">
            Full CRUD demo with seed data — stored in your browser.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              'Unlimited bills & payments',
              'Multi-meter management',
              'Usage & cost analytics',
              'Export / import JSON',
              'Beautiful dark UI',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-ink-300">
                <CheckCircle2 size={16} className="shrink-0 text-volt-400" />
                {item}
              </li>
            ))}
          </ul>
          <Link to="/app" className="mt-8 block">
            <Button className="w-full" size="lg" icon={<TrendingDown size={18} />}>
              Start Managing Bills
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-ink-800/80 py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 md:flex-row">
        <div className="flex items-center gap-2">
          <Zap size={18} className="text-volt-400" fill="currentColor" />
          <span className="font-semibold text-ink-200">VoltTrack</span>
        </div>
        <p className="text-sm text-ink-500">
          © {new Date().getFullYear()} VoltTrack. Electric bill management, reimagined.
        </p>
        <Link to="/app" className="text-sm text-volt-400 hover:text-volt-300">
          Open app →
        </Link>
      </div>
    </footer>
  )
}

export function Landing() {
  return (
    <div className="min-h-screen bg-ink-950 text-ink-100 overflow-x-hidden">
      <ParallaxHero />
      <FeatureSection />
      <StatsBand />
      <HowItWorks />
      <Pricing />
      <Footer />
    </div>
  )
}
