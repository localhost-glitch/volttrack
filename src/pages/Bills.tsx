import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Search, Filter } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input, Select, Textarea, Badge } from '../components/ui/Input'
import type { Bill, BillStatus } from '../types'
import {
  formatCurrency,
  formatDate,
  formatKwh,
  getEffectiveStatus,
  getBillPaidAmount,
  statusColor,
  statusLabel,
} from '../lib/utils'

const emptyForm = {
  meterId: '',
  periodStart: '',
  periodEnd: '',
  dueDate: '',
  usageKwh: '',
  amount: '',
  status: 'pending' as BillStatus,
  notes: '',
}

export function Bills() {
  const { data, addBill, updateBill, deleteBill } = useApp()
  const { bills, meters, payments, settings } = data
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Bill | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [meterFilter, setMeterFilter] = useState<string>('all')

  const meterName = (id: string) =>
    meters.find((m) => m.id === id)?.name ?? 'Unknown'

  const openCreate = () => {
    setEditing(null)
    setForm({
      ...emptyForm,
      meterId: meters[0]?.id ?? '',
      periodStart: new Date().toISOString().slice(0, 10),
      periodEnd: new Date().toISOString().slice(0, 10),
      dueDate: new Date().toISOString().slice(0, 10),
    })
    setOpen(true)
  }

  const openEdit = (bill: Bill) => {
    setEditing(bill)
    setForm({
      meterId: bill.meterId,
      periodStart: bill.periodStart,
      periodEnd: bill.periodEnd,
      dueDate: bill.dueDate,
      usageKwh: String(bill.usageKwh),
      amount: String(bill.amount),
      status: bill.status,
      notes: bill.notes ?? '',
    })
    setOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      meterId: form.meterId,
      periodStart: form.periodStart,
      periodEnd: form.periodEnd,
      dueDate: form.dueDate,
      usageKwh: parseFloat(form.usageKwh) || 0,
      amount: parseFloat(form.amount) || 0,
      status: form.status,
      notes: form.notes || undefined,
    }
    if (editing) {
      updateBill(editing.id, payload)
    } else {
      addBill(payload)
    }
    setOpen(false)
  }

  const filtered = useMemo(() => {
    return bills
      .filter((b) => {
        const status = getEffectiveStatus(b, payments)
        if (statusFilter !== 'all' && status !== statusFilter) return false
        if (meterFilter !== 'all' && b.meterId !== meterFilter) return false
        if (query) {
          const q = query.toLowerCase()
          const hay = `${meterName(b.meterId)} ${b.notes ?? ''} ${b.amount}`.toLowerCase()
          if (!hay.includes(q)) return false
        }
        return true
      })
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
  }, [bills, payments, query, statusFilter, meterFilter, meters])

  const calcAmount = () => {
    const meter = meters.find((m) => m.id === form.meterId)
    if (!meter || !form.usageKwh) return
    const amt = (parseFloat(form.usageKwh) * meter.ratePerKwh).toFixed(2)
    setForm((f) => ({ ...f, amount: amt }))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-50 md:text-3xl">Bills</h1>
          <p className="mt-1 text-ink-400">
            Create, edit, and track electric bills
          </p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate} disabled={!meters.length}>
          Add Bill
        </Button>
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
              placeholder="Search bills..."
              className="w-full rounded-xl border border-ink-700 bg-ink-950/60 py-2.5 pl-9 pr-3 text-sm text-ink-100 outline-none focus:border-volt-500/50 focus:ring-2 focus:ring-volt-500/20"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-ink-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2.5 text-sm text-ink-100 outline-none"
            >
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="pending">Pending</option>
              <option value="partial">Partial</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
            </select>
            <select
              value={meterFilter}
              onChange={(e) => setMeterFilter(e.target.value)}
              className="rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2.5 text-sm text-ink-100 outline-none"
            >
              <option value="all">All meters</option>
              {meters.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink-800 text-ink-500">
                <th className="pb-3 font-medium">Meter</th>
                <th className="pb-3 font-medium">Period</th>
                <th className="pb-3 font-medium">Usage</th>
                <th className="pb-3 font-medium">Amount</th>
                <th className="pb-3 font-medium">Paid</th>
                <th className="pb-3 font-medium">Due</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-ink-500">
                    No bills found. Add a bill to get started.
                  </td>
                </tr>
              )}
              {filtered.map((b) => {
                const status = getEffectiveStatus(b, payments)
                const paid = getBillPaidAmount(b.id, payments)
                return (
                  <tr
                    key={b.id}
                    className="border-b border-ink-800/50 text-ink-300 hover:bg-ink-800/20"
                  >
                    <td className="py-3 font-medium text-ink-100">
                      {meterName(b.meterId)}
                    </td>
                    <td className="py-3 text-xs">
                      {formatDate(b.periodStart)} – {formatDate(b.periodEnd)}
                    </td>
                    <td className="py-3 font-mono text-xs">
                      {formatKwh(b.usageKwh)}
                    </td>
                    <td className="py-3">
                      {formatCurrency(b.amount, settings.currency)}
                    </td>
                    <td className="py-3 text-emerald-400/90">
                      {formatCurrency(paid, settings.currency)}
                    </td>
                    <td className="py-3">{formatDate(b.dueDate)}</td>
                    <td className="py-3">
                      <Badge className={statusColor(status)}>
                        {statusLabel(status)}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEdit(b)}
                          className="rounded-lg p-2 text-ink-400 hover:bg-ink-800 hover:text-volt-300 cursor-pointer"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Delete this bill and its payments?'))
                              deleteBill(b.id)
                          }}
                          className="rounded-lg p-2 text-ink-400 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit Bill' : 'New Bill'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Meter"
            id="meter"
            value={form.meterId}
            onChange={(e) => setForm({ ...form, meterId: e.target.value })}
            required
          >
            {meters.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.accountNumber})
              </option>
            ))}
          </Select>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Period start"
              type="date"
              value={form.periodStart}
              onChange={(e) => setForm({ ...form, periodStart: e.target.value })}
              required
            />
            <Input
              label="Period end"
              type="date"
              value={form.periodEnd}
              onChange={(e) => setForm({ ...form, periodEnd: e.target.value })}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Due date"
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              required
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as BillStatus })
              }
            >
              <option value="draft">Draft</option>
              <option value="pending">Pending</option>
              <option value="partial">Partial</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
            </Select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Input
                label="Usage (kWh)"
                type="number"
                step="0.1"
                min="0"
                value={form.usageKwh}
                onChange={(e) => setForm({ ...form, usageKwh: e.target.value })}
                required
              />
              <button
                type="button"
                onClick={calcAmount}
                className="mt-1.5 text-xs text-volt-400 hover:text-volt-300 cursor-pointer"
              >
                Estimate amount from rate →
              </button>
            </div>
            <Input
              label={`Amount (${settings.currency})`}
              type="number"
              step="0.01"
              min="0"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>
          <Textarea
            label="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Optional notes..."
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? 'Save Changes' : 'Create Bill'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
