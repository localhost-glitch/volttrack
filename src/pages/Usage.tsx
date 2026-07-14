import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts'
import { format, parseISO } from 'date-fns'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input, Select, Textarea } from '../components/ui/Input'
import type { UsageReading } from '../types'
import { formatDate, formatKwh } from '../lib/utils'

const emptyForm = {
  meterId: '',
  date: '',
  kwh: '',
  notes: '',
}

export function Usage() {
  const { data, addUsage, updateUsage, deleteUsage } = useApp()
  const { usage, meters } = data
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<UsageReading | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [meterFilter, setMeterFilter] = useState('all')

  const meterName = (id: string) =>
    meters.find((m) => m.id === id)?.name ?? 'Unknown'

  const openCreate = () => {
    setEditing(null)
    setForm({
      ...emptyForm,
      meterId: meters[0]?.id ?? '',
      date: new Date().toISOString().slice(0, 10),
    })
    setOpen(true)
  }

  const openEdit = (u: UsageReading) => {
    setEditing(u)
    setForm({
      meterId: u.meterId,
      date: u.date,
      kwh: String(u.kwh),
      notes: u.notes ?? '',
    })
    setOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      meterId: form.meterId,
      date: form.date,
      kwh: parseFloat(form.kwh) || 0,
      notes: form.notes || undefined,
    }
    if (editing) updateUsage(editing.id, payload)
    else addUsage(payload)
    setOpen(false)
  }

  const filtered = useMemo(() => {
    return usage
      .filter((u) => meterFilter === 'all' || u.meterId === meterFilter)
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [usage, meterFilter])

  const chartData = useMemo(() => {
    const map = new Map<string, Record<string, number | string>>()
    const sorted = [...usage].sort((a, b) => a.date.localeCompare(b.date))
    for (const u of sorted) {
      if (meterFilter !== 'all' && u.meterId !== meterFilter) continue
      const key = format(parseISO(u.date), 'MMM yyyy')
      const mName = meterName(u.meterId)
      if (!map.has(key)) map.set(key, { month: key })
      const row = map.get(key)!
      row[mName] = ((row[mName] as number) || 0) + u.kwh
    }
    return Array.from(map.values()).slice(-12)
  }, [usage, meterFilter, meters])

  const meterNamesInChart = useMemo(() => {
    const ids =
      meterFilter === 'all'
        ? meters.map((m) => m.id)
        : [meterFilter]
    return meters.filter((m) => ids.includes(m.id)).map((m) => m.name)
  }, [meters, meterFilter])

  const colors = ['#22d3ee', '#fbbf24', '#a78bfa', '#34d399', '#f472b6']

  const totalKwh = filtered.reduce((s, u) => s + u.kwh, 0)
  const avgKwh = filtered.length ? totalKwh / filtered.length : 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-50 md:text-3xl">Usage</h1>
          <p className="mt-1 text-ink-400">
            Track kWh consumption per meter over time
          </p>
        </div>
        <Button
          icon={<Plus size={16} />}
          onClick={openCreate}
          disabled={!meters.length}
        >
          Add Reading
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-ink-400">Total (filtered)</p>
          <p className="mt-1 text-2xl font-bold text-volt-300">
            {formatKwh(totalKwh)}
          </p>
        </Card>
        <Card delay={0.05}>
          <p className="text-sm text-ink-400">Average reading</p>
          <p className="mt-1 text-2xl font-bold text-ink-50">
            {formatKwh(avgKwh)}
          </p>
        </Card>
        <Card delay={0.1}>
          <p className="text-sm text-ink-400">Readings</p>
          <p className="mt-1 text-2xl font-bold text-ink-50">{filtered.length}</p>
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-ink-50">Consumption chart</h2>
          <select
            value={meterFilter}
            onChange={(e) => setMeterFilter(e.target.value)}
            className="rounded-xl border border-ink-700 bg-ink-950/60 px-3 py-2 text-sm text-ink-100 outline-none"
          >
            <option value="all">All meters</option>
            {meters.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div className="h-72">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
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
                <Legend />
                {meterNamesInChart.map((name, i) => (
                  <Bar
                    key={name}
                    dataKey={name}
                    fill={colors[i % colors.length]}
                    radius={[4, 4, 0, 0]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-ink-500">
              No usage readings yet
            </div>
          )}
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 font-semibold text-ink-50">Reading log</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink-800 text-ink-500">
                <th className="pb-3 font-medium">Date</th>
                <th className="pb-3 font-medium">Meter</th>
                <th className="pb-3 font-medium">kWh</th>
                <th className="pb-3 font-medium">Notes</th>
                <th className="pb-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-ink-500">
                    No readings yet.
                  </td>
                </tr>
              )}
              {filtered.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-ink-800/50 text-ink-300 hover:bg-ink-800/20"
                >
                  <td className="py-3">{formatDate(u.date)}</td>
                  <td className="py-3 text-ink-100">{meterName(u.meterId)}</td>
                  <td className="py-3 font-mono text-volt-300">
                    {formatKwh(u.kwh)}
                  </td>
                  <td className="py-3 text-ink-500">{u.notes || '—'}</td>
                  <td className="py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => openEdit(u)}
                        className="rounded-lg p-2 text-ink-400 hover:bg-ink-800 hover:text-volt-300 cursor-pointer"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Delete this reading?'))
                            deleteUsage(u.id)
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
        title={editing ? 'Edit Reading' : 'Add Usage Reading'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Meter"
            value={form.meterId}
            onChange={(e) => setForm({ ...form, meterId: e.target.value })}
            required
          >
            {meters.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </Select>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Date"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
            <Input
              label="kWh"
              type="number"
              step="0.1"
              min="0"
              value={form.kwh}
              onChange={(e) => setForm({ ...form, kwh: e.target.value })}
              required
            />
          </div>
          <Textarea
            label="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? 'Save' : 'Add Reading'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
