import { useRef, useState } from 'react'
import { Download, Upload, RotateCcw, Save } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'

export function Settings() {
  const { data, updateSettings, resetToSeed, exportJson, importJson } = useApp()
  const { settings, meters, bills, payments, usage } = data
  const fileRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({ ...settings })
  const [msg, setMsg] = useState('')

  const save = (e: React.FormEvent) => {
    e.preventDefault()
    updateSettings(form)
    setMsg('Settings saved')
    setTimeout(() => setMsg(''), 2500)
  }

  const handleExport = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `volttrack-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        importJson(String(reader.result))
        setMsg('Data imported successfully')
        setTimeout(() => setMsg(''), 2500)
      } catch {
        alert('Invalid JSON file')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-ink-50 md:text-3xl">Settings</h1>
        <p className="mt-1 text-ink-400">
          Preferences, data export, and workspace controls
        </p>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {msg}
        </div>
      )}

      <Card>
        <h2 className="mb-4 font-semibold text-ink-50">Preferences</h2>
        <form onSubmit={save} className="space-y-4">
          <Input
            label="Company / workspace name"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Currency code"
              value={form.currency}
              onChange={(e) =>
                setForm({ ...form, currency: e.target.value.toUpperCase() })
              }
              maxLength={3}
              placeholder="USD"
            />
            <Input
              label="Reminder days before due"
              type="number"
              min={1}
              max={60}
              value={form.reminderDays}
              onChange={(e) =>
                setForm({
                  ...form,
                  reminderDays: parseInt(e.target.value, 10) || 7,
                })
              }
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.emailNotifications}
              onChange={(e) =>
                setForm({ ...form, emailNotifications: e.target.checked })
              }
              className="h-4 w-4 rounded accent-volt-500"
            />
            Enable bill reminder notifications (local preference)
          </label>
          <Button type="submit" icon={<Save size={16} />}>
            Save settings
          </Button>
        </form>
      </Card>

      <Card delay={0.05}>
        <h2 className="mb-2 font-semibold text-ink-50">Data overview</h2>
        <p className="mb-4 text-sm text-ink-400">
          All data is stored in your browser&apos;s localStorage.
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Meters', n: meters.length },
            { label: 'Bills', n: bills.length },
            { label: 'Payments', n: payments.length },
            { label: 'Readings', n: usage.length },
          ].map((x) => (
            <div
              key={x.label}
              className="rounded-xl border border-ink-800 bg-ink-950/50 p-3 text-center"
            >
              <p className="text-2xl font-bold text-volt-300">{x.n}</p>
              <p className="text-xs text-ink-500">{x.label}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card delay={0.1}>
        <h2 className="mb-4 font-semibold text-ink-50">Import / Export</h2>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            icon={<Download size={16} />}
            onClick={handleExport}
          >
            Export JSON
          </Button>
          <Button
            variant="outline"
            icon={<Upload size={16} />}
            onClick={() => fileRef.current?.click()}
          >
            Import JSON
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImport}
          />
        </div>
      </Card>

      <Card delay={0.15} className="border-rose-500/20">
        <h2 className="mb-2 font-semibold text-rose-300">Danger zone</h2>
        <p className="mb-4 text-sm text-ink-400">
          Reset restores demo seed data and overwrites your current workspace.
        </p>
        <Button
          variant="danger"
          icon={<RotateCcw size={16} />}
          onClick={() => {
            if (
              confirm(
                'Reset all data to demo seed? This cannot be undone (export first if needed).'
              )
            ) {
              resetToSeed()
              setForm({ ...createSettingsFromReset() })
              setMsg('Workspace reset to demo data')
              setTimeout(() => setMsg(''), 2500)
            }
          }}
        >
          Reset to demo data
        </Button>
      </Card>
    </div>
  )
}

function createSettingsFromReset() {
  return {
    currency: 'USD',
    reminderDays: 7,
    darkMode: true,
    companyName: 'VoltTrack',
    emailNotifications: true,
  }
}
