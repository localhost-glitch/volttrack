import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card, StatCard } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input, Select, Textarea, Badge } from '../components/ui/Input'
import type { Payment, PaymentMethod } from '../types'
import { formatCurrency, formatDate } from '../lib/utils'
import { CreditCard, Banknote, Wallet } from 'lucide-react'

const emptyForm = {
  billId: '',
  amount: '',
  method: 'card' as PaymentMethod,
  paidAt: '',
  reference: '',
  notes: '',
}

const methodColors: Record<PaymentMethod, string> = {
  card: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  bank: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  cash: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  'auto-pay': 'bg-volt-500/20 text-volt-300 border-volt-500/30',
  other: 'bg-ink-600/40 text-ink-300 border-ink-500/30',
}

export function Payments() {
  const { data, addPayment, updatePayment, deletePayment } = useApp()
  const { payments, bills, meters, settings } = data
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Payment | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [query, setQuery] = useState('')
  const [methodFilter, setMethodFilter] = useState('all')

  const billLabel = (billId: string) => {
    const b = bills.find((x) => x.id === billId)
    if (!b) return 'Deleted bill'
    const meter = meters.find((m) => m.id === b.meterId)
    return `${meter?.name ?? 'Meter'} · ${formatDate(b.periodStart)}`
  }

  const openCreate = () => {
    setEditing(null)
    const openBills = bills.filter((b) => b.status !== 'paid')
    setForm({
      ...emptyForm,
      billId: openBills[0]?.id ?? bills[0]?.id ?? '',
      paidAt: new Date().toISOString().slice(0, 10),
      amount: openBills[0] ? String(openBills[0].amount) : '',
    })
    setOpen(true)
  }

  const openEdit = (p: Payment) => {
    setEditing(p)
    setForm({
      billId: p.billId,
      amount: String(p.amount),
      method: p.method,
      paidAt: p.paidAt,
      reference: p.reference ?? '',
      notes: p.notes ?? '',
    })
    setOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      billId: form.billId,
      amount: parseFloat(form.amount) || 0,
      method: form.method,
      paidAt: form.paidAt,
      reference: form.reference || undefined,
      notes: form.notes || undefined,
    }
    if (editing) {
      updatePayment(editing.id, payload)
    } else {
      addPayment(payload)
    }
    setOpen(false)
  }

  const filtered = useMemo(() => {
    return payments
      .filter((p) => {
        if (methodFilter !== 'all' && p.method !== methodFilter) return false
        if (query) {
          const q = query.toLowerCase()
          const hay =
            `${billLabel(p.billId)} ${p.reference ?? ''} ${p.method} ${p.amount}`.toLowerCase()
          if (!hay.includes(q)) return false
        }
        return true
      })
      .sort((a, b) => b.paidAt.localeCompare(a.paidAt))
  }, [payments, query, methodFilter, bills, meters])

  const total = payments.reduce((s, p) => s + p.amount, 0)
  const thisMonth = payments
    .filter((p) => p.paidAt.startsWith(new Date().toISOString().slice(0, 7)))
    .reduce((s, p) => s + p.amount, 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-50 md:text-3xl">
            Payment History
          </h1>
          <p className="mt-1 text-ink-400">
            Record and review all electric bill payments
          </p>
        </div>
        <Button
          icon={<Plus size={16} />}
          onClick={openCreate}
          disabled={!bills.length}
        >
          Record Payment
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="All-time paid"
          value={formatCurrency(total, settings.currency)}
          icon={<Wallet size={20} />}
          accent="emerald"
        />
        <StatCard
          label="This month"
          value={formatCurrency(thisMonth, settings.currency)}
          icon={<CreditCard size={20} />}
          accent="volt"
          delay={0.05}
        />
        <StatCard
          label="Transactions"
          value={String(payments.length)}
          icon={<Banknote size={20} />}
          accent="sky"
          delay={0.1}
        />
      </div>

      <Card>
        <div className="mb-5 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search payments..."
              className="w-full rounded-xl border border-ink-700 bg-ink-950/60 py-2.5 pl-9 pr-3 text-sm text-ink-100 outline-none focus:border-volt-500/50 focus:ring-2 focus:ring-volt-500/20"
            />
          </div>
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            className="rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2.5 text-sm text-ink-100 outline-none"
          >
            <option value="all">All methods</option>
            <option value="card">Card</option>
            <option value="bank">Bank</option>
            <option value="cash">Cash</option>
            <option value="auto-pay">Auto-pay</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink-800 text-ink-500">
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Bill</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Method</th>
                <th className="pb-3 font-medium">Reference</th>
                <th className="pb-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-ink-500">
                    No payments found.
                  </td>
                </tr>
              )}
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  className="border-b border-ink-800/50 text-ink-300 hover:bg-ink-800/20"
                >
                  <td className="py-3">{formatDate(p.paidAt)}</td>
                  <td className="py-3 text-ink-100">{billLabel(p.billId)}</td>
                  <td className="py-3 font-semibold text-emerald-300">
                    {formatCurrency(p.amount, settings.currency)}
                  </td>
                  <td className="py-3">
                    <Badge className={methodColors[p.method]}>{p.method}</Badge>
                  </td>
                  <td className="py-3 font-mono text-xs text-ink-400">
                    {p.reference || '—'}
                  </td>
                  <td className="py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => openEdit(p)}
                        className="rounded-lg p-2 text-ink-400 hover:bg-ink-800 hover:text-volt-300 cursor-pointer"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Delete this payment?'))
                            deletePayment(p.id)
                        }}
                        className="rounded-lg p-2 text-ink-400 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit Payment' : 'Record Payment'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Bill"
            value={form.billId}
            onChange={(e) => {
              const bill = bills.find((b) => b.id === e.target.value)
              setForm({
                ...form,
                billId: e.target.value,
                amount: bill && !editing ? String(bill.amount) : form.amount,
              })
            }}
            required
          >
            {bills.map((b) => {
              const m = meters.find((x) => x.id === b.meterId)
              return (
                <option key={b.id} value={b.id}>
                  {m?.name} · {formatDate(b.periodStart)} ·{' '}
                  {formatCurrency(b.amount, settings.currency)} ({b.status})
                </option>
              )
            })}
          </Select>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Amount"
              type="number"
              step="0.01"
              min="0"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
            <Input
              label="Paid on"
              type="date"
              value={form.paidAt}
              onChange={(e) => setForm({ ...form, paidAt: e.target.value })}
              required
            />
          </div>
          <Select
            label="Method"
            value={form.method}
            onChange={(e) =>
              setForm({ ...form, method: e.target.value as PaymentMethod })
            }
          >
            <option value="card">Card</option>
            <option value="bank">Bank transfer</option>
            <option value="cash">Cash</option>
            <option value="auto-pay">Auto-pay</option>
            <option value="other">Other</option>
          </Select>
          <Input
            label="Reference #"
            value={form.reference}
            onChange={(e) => setForm({ ...form, reference: e.target.value })}
            placeholder="Optional transaction ID"
          />
          <Textarea
            label="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editing ? 'Save Changes' : 'Record Payment'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
