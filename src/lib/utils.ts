import { format, parseISO, isPast, differenceInDays } from 'date-fns'
import type { Bill, BillStatus, Payment } from '../types'

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatKwh(kwh: number): string {
  return `${kwh.toLocaleString('en-US', { maximumFractionDigits: 1 })} kWh`
}

export function formatDate(date: string): string {
  try {
    return format(parseISO(date), 'MMM d, yyyy')
  } catch {
    return date
  }
}

export function formatDateShort(date: string): string {
  try {
    return format(parseISO(date), 'MMM yyyy')
  } catch {
    return date
  }
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function getBillPaidAmount(billId: string, payments: Payment[]): number {
  return payments
    .filter((p) => p.billId === billId)
    .reduce((sum, p) => sum + p.amount, 0)
}

export function getEffectiveStatus(bill: Bill, payments: Payment[]): BillStatus {
  if (bill.status === 'draft') return 'draft'
  const paid = getBillPaidAmount(bill.id, payments)
  if (paid >= bill.amount - 0.01) return 'paid'
  if (paid > 0) return 'partial'
  if (isPast(parseISO(bill.dueDate)) && bill.status !== 'paid') return 'overdue'
  return bill.status === 'paid' ? 'pending' : bill.status
}

export function daysUntilDue(dueDate: string): number {
  return differenceInDays(parseISO(dueDate), new Date())
}

export function statusColor(status: BillStatus): string {
  const map: Record<BillStatus, string> = {
    draft: 'bg-ink-600 text-ink-200',
    pending: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    paid: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    overdue: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
    partial: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  }
  return map[status]
}

export function statusLabel(status: BillStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1)
}
