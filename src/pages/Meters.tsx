import { useState } from 'react'
import { Plus, Pencil, Trash2, Gauge, MapPin, Hash } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input, Select, Badge } from '../components/ui/Input'
import type { Meter, MeterType } from '../types'
import { formatCurrency } from '../lib/utils'

const emptyForm = {
  name: '',
  accountNumber: '',
  address: '',
  type: 'residential' as MeterType,
  ratePerKwh: '0.14',
  active: true,
}

const typeColors: Record<MeterType, string> = {
  residential: 'bg-volt-500/20 text-volt-300 border-volt-500/30',
  commercial: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  industrial: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
}

export function Meters() {
  const { data, addMeter, updateMeter, deleteMeter } = useApp()
  const { meters, bills, usage, settings } = data
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Meter | null>(null)
  const [form, setForm] = useState(emptyForm)

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setOpen(true)
  }

  const openEdit = (m: Meter) => {
    setEditing(m)
    setForm({
      name: m.name,
      accountNumber: m.accountNumber,
      address: m.address,
      type: m.type,
      ratePerKwh: String(m.ratePerKwh),
      active: m.active,
    })
    setOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload = {
      name: form.name,
      accountNumber: form.accountNumber,
      address: form.address,
      type: form.type,
      ratePerKwh: parseFloat(form.ratePerKwh) || 0,
      active: form.active,
    }
    if (editing) updateMeter(editing.id, payload)
    else addMeter(payload)
    setOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-50 md:text-3xl">Meters</h1>
          <p className="mt-1 text-ink-400">
            Manage accounts, addresses, and rate schedules
          </p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate}>
          Add Meter
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {meters.length === 0 && (
          <Card className="sm:col-span-2 xl:col-span-3 text-center py-12">
            <Gauge className="mx-auto text-ink-600" size={40} />
            <p className="mt-3 text-ink-400">No meters yet. Add your first one.</p>
          </Card>
        )}
        {meters.map((m, i) => {
          const billCount = bills.filter((b) => b.meterId === m.id).length
          const usageTotal = usage
            .filter((u) => u.meterId === m.id)
            .reduce((s, u) => s + u.kwh, 0)
          return (
            <Card key={m.id} delay={i * 0.05} hover>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-volt-500/15 text-volt-400">
                    <Gauge size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-ink-50">{m.name}</h3>
                    <Badge className={typeColors[m.type]}>{m.type}</Badge>
                  </div>
                </div>
                <span
                  className={`text-xs font-medium ${m.active ? 'text-emerald-400' : 'text-ink-500'}`}
                >
                  {m.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <p className="flex items-center gap-2 text-ink-400">
                  <Hash size={14} />
                  <span className="font-mono text-ink-300">{m.accountNumber}</span>
                </p>
                <p className="flex items-start gap-2 text-ink-400">
                  <MapPin size={14} className="mt-0.5 shrink-0" />
                  <span>{m.address}</span>
                </p>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-ink-800 bg-ink-950/40 p-3 text-center">
                <div>
                  <p className="text-[10px] uppercase text-ink-500">Rate</p>
                  <p className="text-sm font-semibold text-ink-100">
                    {formatCurrency(m.ratePerKwh, settings.currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-ink-500">Bills</p>
                  <p className="text-sm font-semibold text-ink-100">{billCount}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-ink-500">Usage</p>
                  <p className="text-sm font-semibold text-volt-300">
                    {Math.round(usageTotal)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  className="flex-1"
                  icon={<Pencil size={14} />}
                  onClick={() => openEdit(m)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  icon={<Trash2 size={14} />}
                  onClick={() => {
                    if (
                      confirm(
                        'Delete this meter? Related bills and usage will also be removed.'
                      )
                    )
                      deleteMeter(m.id)
                  }}
                >
                  Delete
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit Meter' : 'Add Meter'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Home — Main"
            required
          />
          <Input
            label="Account number"
            value={form.accountNumber}
            onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
            required
          />
          <Input
            label="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Type"
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value as MeterType })
              }
            >
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="industrial">Industrial</option>
            </Select>
            <Input
              label="Rate per kWh"
              type="number"
              step="0.001"
              min="0"
              value={form.ratePerKwh}
              onChange={(e) => setForm({ ...form, ratePerKwh: e.target.value })}
              required
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="h-4 w-4 rounded border-ink-600 accent-volt-500"
            />
            Active meter
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? 'Save' : 'Add Meter'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
