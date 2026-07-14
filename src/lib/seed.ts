import { v4 as uuid } from 'uuid'
import type { AppData } from '../types'

const meter1 = uuid()
const meter2 = uuid()

function monthsAgo(n: number, day = 1): string {
  const d = new Date()
  d.setMonth(d.getMonth() - n)
  d.setDate(day)
  return d.toISOString().slice(0, 10)
}

function monthsAgoEnd(n: number): string {
  const d = new Date()
  d.setMonth(d.getMonth() - n + 1)
  d.setDate(0)
  return d.toISOString().slice(0, 10)
}

export function createSeedData(): AppData {
  const bills = [
    {
      id: uuid(),
      meterId: meter1,
      periodStart: monthsAgo(5),
      periodEnd: monthsAgoEnd(5),
      dueDate: monthsAgo(4, 15),
      usageKwh: 820,
      amount: 124.5,
      status: 'paid' as const,
      notes: 'Winter peak usage',
      createdAt: monthsAgo(5),
      updatedAt: monthsAgo(4),
    },
    {
      id: uuid(),
      meterId: meter1,
      periodStart: monthsAgo(4),
      periodEnd: monthsAgoEnd(4),
      dueDate: monthsAgo(3, 15),
      usageKwh: 745,
      amount: 112.3,
      status: 'paid' as const,
      createdAt: monthsAgo(4),
      updatedAt: monthsAgo(3),
    },
    {
      id: uuid(),
      meterId: meter1,
      periodStart: monthsAgo(3),
      periodEnd: monthsAgoEnd(3),
      dueDate: monthsAgo(2, 15),
      usageKwh: 690,
      amount: 98.75,
      status: 'paid' as const,
      createdAt: monthsAgo(3),
      updatedAt: monthsAgo(2),
    },
    {
      id: uuid(),
      meterId: meter1,
      periodStart: monthsAgo(2),
      periodEnd: monthsAgoEnd(2),
      dueDate: monthsAgo(1, 15),
      usageKwh: 710,
      amount: 105.2,
      status: 'paid' as const,
      createdAt: monthsAgo(2),
      updatedAt: monthsAgo(1),
    },
    {
      id: uuid(),
      meterId: meter1,
      periodStart: monthsAgo(1),
      periodEnd: monthsAgoEnd(1),
      dueDate: monthsAgo(0, 15),
      usageKwh: 780,
      amount: 118.9,
      status: 'pending' as const,
      notes: 'AC season starting',
      createdAt: monthsAgo(1),
      updatedAt: monthsAgo(1),
    },
    {
      id: uuid(),
      meterId: meter2,
      periodStart: monthsAgo(2),
      periodEnd: monthsAgoEnd(2),
      dueDate: monthsAgo(1, 20),
      usageKwh: 1450,
      amount: 289.0,
      status: 'partial' as const,
      notes: 'Office suite B',
      createdAt: monthsAgo(2),
      updatedAt: monthsAgo(1),
    },
    {
      id: uuid(),
      meterId: meter2,
      periodStart: monthsAgo(1),
      periodEnd: monthsAgoEnd(1),
      dueDate: monthsAgo(0, 20),
      usageKwh: 1320,
      amount: 264.5,
      status: 'overdue' as const,
      createdAt: monthsAgo(1),
      updatedAt: monthsAgo(1),
    },
  ]

  const payments = [
    {
      id: uuid(),
      billId: bills[0].id,
      amount: 124.5,
      method: 'auto-pay' as const,
      paidAt: monthsAgo(4, 10),
      reference: 'AP-88421',
      createdAt: monthsAgo(4, 10),
    },
    {
      id: uuid(),
      billId: bills[1].id,
      amount: 112.3,
      method: 'card' as const,
      paidAt: monthsAgo(3, 12),
      reference: 'CC-99210',
      createdAt: monthsAgo(3, 12),
    },
    {
      id: uuid(),
      billId: bills[2].id,
      amount: 98.75,
      method: 'bank' as const,
      paidAt: monthsAgo(2, 8),
      reference: 'ACH-33102',
      createdAt: monthsAgo(2, 8),
    },
    {
      id: uuid(),
      billId: bills[3].id,
      amount: 105.2,
      method: 'auto-pay' as const,
      paidAt: monthsAgo(1, 9),
      reference: 'AP-88501',
      createdAt: monthsAgo(1, 9),
    },
    {
      id: uuid(),
      billId: bills[5].id,
      amount: 150.0,
      method: 'bank' as const,
      paidAt: monthsAgo(1, 5),
      reference: 'ACH-34011',
      notes: 'Partial payment',
      createdAt: monthsAgo(1, 5),
    },
  ]

  const usage = Array.from({ length: 12 }, (_, i) => {
    const month = 11 - i
    const base = 700 + Math.sin(i * 0.8) * 100
    return {
      id: uuid(),
      meterId: meter1,
      date: monthsAgo(month, 28),
      kwh: Math.round(base + Math.random() * 80),
      createdAt: monthsAgo(month, 28),
    }
  }).concat(
    Array.from({ length: 6 }, (_, i) => {
      const month = 5 - i
      return {
        id: uuid(),
        meterId: meter2,
        date: monthsAgo(month, 28),
        kwh: Math.round(1300 + Math.random() * 200),
        createdAt: monthsAgo(month, 28),
      }
    })
  )

  return {
    meters: [
      {
        id: meter1,
        name: 'Home — Main',
        accountNumber: 'ACC-48291-01',
        address: '1247 Oakridge Ave, Austin, TX 78701',
        type: 'residential',
        ratePerKwh: 0.142,
        active: true,
        createdAt: monthsAgo(12),
      },
      {
        id: meter2,
        name: 'Office Suite B',
        accountNumber: 'ACC-77301-02',
        address: '500 Commerce St, Suite 200, Austin, TX 78702',
        type: 'commercial',
        ratePerKwh: 0.118,
        active: true,
        createdAt: monthsAgo(8),
      },
    ],
    bills,
    payments,
    usage,
    settings: {
      currency: 'USD',
      reminderDays: 7,
      darkMode: true,
      companyName: 'VoltTrack',
      emailNotifications: true,
    },
  }
}
