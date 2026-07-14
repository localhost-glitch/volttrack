import type { AppData } from '../types'
import { createSeedData } from './seed'

const STORAGE_KEY = 'volttrack-data-v1'

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw) as AppData
    }
  } catch {
    // ignore corrupt data
  }
  const seed = createSeedData()
  saveData(seed)
  return seed
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function resetData(): AppData {
  const seed = createSeedData()
  saveData(seed)
  return seed
}

export function exportData(data: AppData): string {
  return JSON.stringify(data, null, 2)
}

export function importData(json: string): AppData {
  const parsed = JSON.parse(json) as AppData
  if (!parsed.meters || !parsed.bills || !parsed.payments) {
    throw new Error('Invalid data format')
  }
  saveData(parsed)
  return parsed
}
