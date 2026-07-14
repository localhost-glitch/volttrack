import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { v4 as uuid } from 'uuid'
import type {
  AppData,
  AppSettings,
  Bill,
  Meter,
  Payment,
  UsageReading,
} from '../types'
import { loadData, resetData, saveData, exportData, importData } from '../lib/storage'

interface AppContextValue {
  data: AppData
  // Meters
  addMeter: (meter: Omit<Meter, 'id' | 'createdAt'>) => void
  updateMeter: (id: string, patch: Partial<Meter>) => void
  deleteMeter: (id: string) => void
  // Bills
  addBill: (bill: Omit<Bill, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateBill: (id: string, patch: Partial<Bill>) => void
  deleteBill: (id: string) => void
  // Payments
  addPayment: (payment: Omit<Payment, 'id' | 'createdAt'>) => void
  updatePayment: (id: string, patch: Partial<Payment>) => void
  deletePayment: (id: string) => void
  // Usage
  addUsage: (usage: Omit<UsageReading, 'id' | 'createdAt'>) => void
  updateUsage: (id: string, patch: Partial<UsageReading>) => void
  deleteUsage: (id: string) => void
  // Settings
  updateSettings: (patch: Partial<AppSettings>) => void
  // Data ops
  resetToSeed: () => void
  exportJson: () => string
  importJson: (json: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(() => loadData())

  useEffect(() => {
    saveData(data)
  }, [data])

  const addMeter = useCallback((meter: Omit<Meter, 'id' | 'createdAt'>) => {
    setData((d) => ({
      ...d,
      meters: [
        ...d.meters,
        { ...meter, id: uuid(), createdAt: new Date().toISOString() },
      ],
    }))
  }, [])

  const updateMeter = useCallback((id: string, patch: Partial<Meter>) => {
    setData((d) => ({
      ...d,
      meters: d.meters.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }))
  }, [])

  const deleteMeter = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      meters: d.meters.filter((m) => m.id !== id),
      bills: d.bills.filter((b) => b.meterId !== id),
      usage: d.usage.filter((u) => u.meterId !== id),
    }))
  }, [])

  const addBill = useCallback(
    (bill: Omit<Bill, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString()
      setData((d) => ({
        ...d,
        bills: [
          { ...bill, id: uuid(), createdAt: now, updatedAt: now },
          ...d.bills,
        ],
      }))
    },
    []
  )

  const updateBill = useCallback((id: string, patch: Partial<Bill>) => {
    setData((d) => ({
      ...d,
      bills: d.bills.map((b) =>
        b.id === id
          ? { ...b, ...patch, updatedAt: new Date().toISOString() }
          : b
      ),
    }))
  }, [])

  const deleteBill = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      bills: d.bills.filter((b) => b.id !== id),
      payments: d.payments.filter((p) => p.billId !== id),
    }))
  }, [])

  const addPayment = useCallback(
    (payment: Omit<Payment, 'id' | 'createdAt'>) => {
      setData((d) => {
        const newPayment: Payment = {
          ...payment,
          id: uuid(),
          createdAt: new Date().toISOString(),
        }
        const bill = d.bills.find((b) => b.id === payment.billId)
        let bills = d.bills
        if (bill) {
          const totalPaid =
            d.payments
              .filter((p) => p.billId === payment.billId)
              .reduce((s, p) => s + p.amount, 0) + payment.amount
          const status =
            totalPaid >= bill.amount - 0.01
              ? 'paid'
              : totalPaid > 0
                ? 'partial'
                : bill.status
          bills = d.bills.map((b) =>
            b.id === payment.billId
              ? { ...b, status, updatedAt: new Date().toISOString() }
              : b
          )
        }
        return {
          ...d,
          payments: [newPayment, ...d.payments],
          bills,
        }
      })
    },
    []
  )

  const updatePayment = useCallback((id: string, patch: Partial<Payment>) => {
    setData((d) => ({
      ...d,
      payments: d.payments.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }))
  }, [])

  const deletePayment = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      payments: d.payments.filter((p) => p.id !== id),
    }))
  }, [])

  const addUsage = useCallback(
    (usage: Omit<UsageReading, 'id' | 'createdAt'>) => {
      setData((d) => ({
        ...d,
        usage: [
          { ...usage, id: uuid(), createdAt: new Date().toISOString() },
          ...d.usage,
        ],
      }))
    },
    []
  )

  const updateUsage = useCallback(
    (id: string, patch: Partial<UsageReading>) => {
      setData((d) => ({
        ...d,
        usage: d.usage.map((u) => (u.id === id ? { ...u, ...patch } : u)),
      }))
    },
    []
  )

  const deleteUsage = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      usage: d.usage.filter((u) => u.id !== id),
    }))
  }, [])

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData((d) => ({
      ...d,
      settings: { ...d.settings, ...patch },
    }))
  }, [])

  const resetToSeed = useCallback(() => {
    setData(resetData())
  }, [])

  const exportJson = useCallback(() => exportData(data), [data])

  const importJson = useCallback((json: string) => {
    setData(importData(json))
  }, [])

  const value = useMemo(
    () => ({
      data,
      addMeter,
      updateMeter,
      deleteMeter,
      addBill,
      updateBill,
      deleteBill,
      addPayment,
      updatePayment,
      deletePayment,
      addUsage,
      updateUsage,
      deleteUsage,
      updateSettings,
      resetToSeed,
      exportJson,
      importJson,
    }),
    [
      data,
      addMeter,
      updateMeter,
      deleteMeter,
      addBill,
      updateBill,
      deleteBill,
      addPayment,
      updatePayment,
      deletePayment,
      addUsage,
      updateUsage,
      deleteUsage,
      updateSettings,
      resetToSeed,
      exportJson,
      importJson,
    ]
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
