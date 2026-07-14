import { Link } from 'react-router-dom'
import {
  DollarSign,
  Zap,
  AlertTriangle,
  CheckCircle2,
  FileText,
  CreditCard,
  ArrowRight,
  Clock,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { useApp } from '../context/AppContext'
import { Card, StatCard } from '../components/ui/Card'
import { Badge } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import {
  formatCurrency,
  formatDate,
  formatKwh,
  getEffectiveStatus,
  statusColor,
  statusLabel,
} from '../lib/utils'
import { format, parseISO } from 'date-fns'

export function Dashboard() {
  const { data } = useApp()
  const { bills, payments, usage, meters, settings } = data

  const pendingBills = bills.filter((b) => {
    const s = getEffectiveStatus(b, payments)
    return s === 'pending' || s === 'partial' || s === 'overdue'
  })
  const overdue = bills.filter(
    (b) => getEffectiveStatus(b, payments) === 'overdue'
  )
  const totalDue = pendingBills.reduce((s, b) => {
    const paid = payments
      .filter((p) => p.billId === b.id)
      .reduce((a, p) => a + p.amount, 0)
    return s + Math.max(0, b.amount - paid)
  }, 0)
  const totalPaid = payments.reduce((s, p) => s + p.amount, 0)
  const totalUsage = usage.reduce((s, u) => s + u.kwh, 0)

  const chartData = [...usage]
    .filter((u) => meters[0] && u.meterId === meters[0].id)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-8)
    .map((u) => ({
      month: format(parseISO(u.date), 'MMM'),
      kwh: u.kwh,
    }))

  const recentBills = [...bills]
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
    .slice(0, 5)

  const recentPayments = [...payments]
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt))
    .slice(0, 5)

  const meterName = (id: string) =>
    meters.find((m) => m.id === id)?.name ?? 'Unknown'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-50 md:text-3xl">Dashboard</h1>
          <p className="mt-1 text-ink-400">
            Overview of bills, usage, and payments
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/app/bills">
            <Button size="sm" variant="secondary" icon={<FileText size={16} />}>
              New Bill
            </Button>
          </Link>
          <Link to="/app/payments">
            <Button size="sm" icon={<CreditCard size={16} />}>
              Record Payment
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Amount Due"
          value={formatCurrency(totalDue, settings.currency)}
          sub={`${pendingBills.length} open bill(s)`}
          icon={<DollarSign size={20} />}
          accent="amber"
          delay={0}
        />
        <StatCard
          label="Total Paid"
          value={formatCurrency(totalPaid, settings.currency)}
          sub={`${payments.length} payments`}
          icon={<CheckCircle2 size={20} />}
          accent="emerald"
          delay={0.05}
        />
        <StatCard
          label="Usage Logged"
          value={formatKwh(totalUsage)}
          sub={`${meters.filter((m) => m.active).length} active meters`}
          icon={<Zap size={20} />}
          accent="volt"
          delay={0.1}
        />
        <StatCard
          label="Overdue"
          value={String(overdue.length)}
          sub={overdue.length ? 'Needs attention' : 'All clear'}
          icon={<AlertTriangle size={20} />}
          accent={overdue.length ? 'rose' : 'sky'}
          delay={0.15}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3" delay={0.1}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-ink-50">Usage trend</h2>
              <p className="text-xs text-ink-500">
                {meters[0]?.name ?? 'Primary meter'} — kWh
              </p>
            </div>
            <Link
              to="/app/usage"
              className="text-xs text-volt-400 hover:text-volt-300 flex items-center gap-1"
            >
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="h-64">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="kwhGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                  <Area
                    type="monotone"
                    dataKey="kwh"
                    stroke="#22d3ee"
                    strokeWidth={2}
                    fill="url(#kwhGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-ink-500 text-sm">
                No usage data yet
              </div>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-2" delay={0.15}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-ink-50">Recent payments</h2>
            <Link
              to="/app/payments"
              className="text-xs text-volt-400 hover:text-volt-300 flex items-center gap-1"
            >
              All <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {recentPayments.length === 0 && (
              <p className="text-sm text-ink-500">No payments yet</p>
            )}
            {recentPayments.map((p) => {
              const bill = bills.find((b) => b.id === p.billId)
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-ink-800 bg-ink-950/40 px-3 py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium text-ink-200">
                      {formatCurrency(p.amount, settings.currency)}
                    </p>
                    <p className="text-xs text-ink-500">
                      {bill ? meterName(bill.meterId) : '—'} · {p.method}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-ink-400 flex items-center gap-1 justify-end">
                      <Clock size={11} />
                      {formatDate(p.paidAt)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <Card delay={0.2}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-ink-50">Recent bills</h2>
          <Link
            to="/app/bills"
            className="text-xs text-volt-400 hover:text-volt-300 flex items-center gap-1"
          >
            Manage bills <ArrowRight size={12} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink-800 text-ink-500">
                <th className="pb-3 font-medium">Meter</th>
                <th className="pb-3 font-medium">Period</th>
                <th className="pb-3 font-medium">Usage</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Due</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentBills.map((b) => {
                const status = getEffectiveStatus(b, payments)
                return (
                  <tr
                    key={b.id}
                    className="border-b border-ink-800/50 text-ink-300"
                  >
                    <td className="py-3 font-medium text-ink-100">
                      {meterName(b.meterId)}
                    </td>
                    <td className="py-3">
                      {formatDate(b.periodStart)} – {formatDate(b.periodEnd)}
                    </td>
                    <td className="py-3 font-mono text-xs">
                      {formatKwh(b.usageKwh)}
                    </td>
                    <td className="py-3">
                      {formatCurrency(b.amount, settings.currency)}
                    </td>
                    <td className="py-3">{formatDate(b.dueDate)}</td>
                    <td className="py-3">
                      <Badge className={statusColor(status)}>
                        {statusLabel(status)}
                      </Badge>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
