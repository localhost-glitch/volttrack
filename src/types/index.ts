export type BillStatus = 'draft' | 'pending' | 'paid' | 'overdue' | 'partial'

export type PaymentMethod = 'card' | 'bank' | 'cash' | 'auto-pay' | 'other'

export type MeterType = 'residential' | 'commercial' | 'industrial'

export interface Meter {
  id: string
  name: string
  accountNumber: string
  address: string
  type: MeterType
  ratePerKwh: number
  active: boolean
  createdAt: string
}

export interface Bill {
  id: string
  meterId: string
  periodStart: string
  periodEnd: string
  dueDate: string
  usageKwh: number
  amount: number
  status: BillStatus
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface Payment {
  id: string
  billId: string
  amount: number
  method: PaymentMethod
  paidAt: string
  reference?: string
  notes?: string
  createdAt: string
}

export interface UsageReading {
  id: string
  meterId: string
  date: string
  kwh: number
  notes?: string
  createdAt: string
}

export interface AppSettings {
  currency: string
  reminderDays: number
  darkMode: boolean
  companyName: string
  emailNotifications: boolean
}

export interface AppData {
  meters: Meter[]
  bills: Bill[]
  payments: Payment[]
  usage: UsageReading[]
  settings: AppSettings
}
