import { useMemo } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  Legend,
} from 'recharts'
import { format, parseISO } from 'date-fns'
import { useApp } from '../context/AppContext'
import { Card, StatCard } from '../components/ui/Card'
import {
  formatCurrency,
  formatKwh,
  getEffectiveStatus,
  getBillPaidAmount,
} from '../lib/utils'
import { TrendingUp, TrendingDown, Percent, Flame } from 'lucide-react'

const COLORS = ['#22d3ee', '#fbbf24', '#a78bfa', '#34d399', '#f472b6', '#60a5fa']

export function Analytics() {
  const { data } = useApp()
  const { bills, payments, usage, meters, settings } = data

  const totalBilled = bills.reduce((s, b) => s + b.amount, 0)
  const totalPaid = payments.reduce((s, p) => s + p.amount, 0)
  const totalUsage = usage.reduce((s, u) => s + u.kwh, 0)
  const avgRate = totalUsage > 0 ? totalBilled / totalUsage : 0
  const payRate = totalBilled > 0 ? (totalPaid / totalBilled) * 100 : 0

  const statusBreakdown = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const b of bills) {
      const s = getEffectiveStatus(b, payments)
      counts[s] = (counts[s] || 0) + 1
    }
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [bills, payments])

  const costByMeter = useMemo(() => {
    return meters.map((m) => {
      const amount = bills
        .filter((b) => b.meterId === m.id)
        .reduce((s, b) => s + b.amount, 0)
      return { name: m.name, amount: Math.round(amount * 100) / 100 }
    })
  }, [meters, bills])

  const monthlySpend = useMemo(() => {
    const map = new Map<string, number>()
    for (const p of payments) {
      const key = format(parseISO(p.paidAt), 'MMM yy')
      map.set(key, (map.get(key) || 0) + p.amount)
    }
    // keep chronological-ish by original dates
    const sorted = [...payments]
      .sort((a, b) => a.paidAt.localeCompare(b.paidAt))
      .map((p) => format(parseISO(p.paidAt), 'MMM yy'))
    const keys = [...new Set(sorted)]
    return keys.map((k) => ({
      month: k,
      paid: Math.round((map.get(k) || 0) * 100) / 100,
    }))
  }, [payments])

  const usageVsCost = useMemo(() => {
    return bills
      .slice()
      .sort((a, b) => a.periodEnd.localeCompare(b.periodEnd))
      .slice(-8)
      .map((b) => ({
        period: format(parseISO(b.periodEnd), 'MMM'),
        kwh: b.usageKwh,
        cost: b.amount,
      }))
  }, [bills])

  const outstanding = bills.reduce((s, b) => {
    const paid = getBillPaidAmount(b.id, payments)
    const status = getEffectiveStatus(b, payments)
    if (status === 'paid' || status === 'draft') return s
    return s + Math.max(0, b.amount - paid)
  }, 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-50 md:text-3xl">Analytics</h1>
        <p className="mt-1 text-ink-400">
          Cost, usage, and payment insights across all meters
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total billed"
          value={formatCurrency(totalBilled, settings.currency)}
          icon={<TrendingUp size={20} />}
          accent="amber"
        />
        <StatCard
          label="Collection rate"
          value={`${payRate.toFixed(0)}%`}
          sub={`${formatCurrency(totalPaid, settings.currency)} collected`}
          icon={<Percent size={20} />}
          accent="emerald"
          delay={0.05}
        />
        <StatCard
          label="Effective rate"
          value={`${formatCurrency(avgRate, settings.currency)}/kWh`}
          sub={formatKwh(totalUsage) + ' total'}
          icon={<Flame size={20} />}
          accent="volt"
          delay={0.1}
        />
        <StatCard
          label="Outstanding"
          value={formatCurrency(outstanding, settings.currency)}
          icon={<TrendingDown size={20} />}
          accent="rose"
          delay={0.15}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-semibold text-ink-50">Bill status mix</h2>
          <div className="h-64">
            {statusBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {statusBreakdown.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: 12,
                      color: '#f1f5f9',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Empty />
            )}
          </div>
        </Card>

        <Card delay={0.05}>
          <h2 className="mb-4 font-semibold text-ink-50">Cost by meter</h2>
          <div className="h-64">
            {costByMeter.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={costByMeter} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis type="number" stroke="#64748b" fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    stroke="#64748b"
                    fontSize={12}
                    width={100}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: 12,
                      color: '#f1f5f9',
                    }}
                  />
                  <Bar dataKey="amount" fill="#22d3ee" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Empty />
            )}
          </div>
        </Card>

        <Card delay={0.1}>
          <h2 className="mb-4 font-semibold text-ink-50">Payment timeline</h2>
          <div className="h-64">
            {monthlySpend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlySpend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: 12,
                      color: '#f1f5f9',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="paid"
                    stroke="#34d399"
                    strokeWidth={2}
                    dot={{ fill: '#34d399' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <Empty />
            )}
          </div>
        </Card>

        <Card delay={0.15}>
          <h2 className="mb-4 font-semibold text-ink-50">Usage vs cost (bills)</h2>
          <div className="h-64">
            {usageVsCost.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={usageVsCost}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="period" stroke="#64748b" fontSize={12} />
                  <YAxis yAxisId="left" stroke="#64748b" fontSize={12} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#64748b"
                    fontSize={12}
                  />
                  <Tooltip
                    contentStyle={{
                      background: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: 12,
                      color: '#f1f5f9',
                    }}
                  />
                  <Legend />
                  <Bar
                    yAxisId="left"
                    dataKey="kwh"
                    fill="#22d3ee"
                    radius={[4, 4, 0, 0]}
                    name="kWh"
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="cost"
                    fill="#fbbf24"
                    radius={[4, 4, 0, 0]}
                    name="Cost"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Empty />
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

function Empty() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-ink-500">
      Not enough data yet
    </div>
  )
}
