import { BigNumber } from 'bignumber.js'

import { VIEW_MODE } from './type'

import { MacroField, MacroPeak } from '@/hooks/tank-query/useMacro'

export const MACRO_FIELDS: { key: MacroField; label: string; short: string; color: string }[] = [
  { key: 'fedRate', label: 'Lãi suất Fed (FEDFUNDS)', short: 'Lãi suất Fed', color: '#60a5fa' },
  { key: 'cpiYoY', label: 'CPI YoY (CPIAUCSL)', short: 'CPI YoY', color: '#f97316' },
  { key: 'pceYoY', label: 'PCE YoY (PCEPI)', short: 'PCE YoY', color: '#a78bfa' },
]

export const MACRO_RANGES = [
  { key: '5', label: '5 năm', months: 60 },
  { key: '10', label: '10 năm', months: 120 },
  { key: '20', label: '20 năm', months: 240 },
  { key: 'all', label: 'Tất cả', months: 0 },
]

// Chế độ "Theo tháng" chỉ lấy N tháng gần nhất
export const RECENT_MONTHS = 12

export const VIEW_MODES = [
  { key: VIEW_MODE.Month, label: 'Theo tháng' },
  { key: VIEW_MODE.Year, label: 'Theo năm' },
]

export const formatPercent = (value?: number | null) => {
  if (value === null || value === undefined) return '-'

  return `${BigNumber(value).decimalPlaces(2).toFormat()}%`
}

export const formatIndex = (value?: number | null) => {
  if (value === null || value === undefined) return '-'

  return BigNumber(value).decimalPlaces(3).toFormat()
}

export const formatPrice = (value?: number | null) => {
  if (!value) return '-'

  return BigNumber(value).decimalPlaces(2).toFormat()
}

// YYYY-MM → MM/YYYY
export const formatMonth = (month?: string) => {
  if (!month) return '-'

  return `${month.slice(5, 7)}/${month.slice(0, 4)}`
}

export const formatPeak = (peak: MacroPeak) => {
  if (!peak) return '-'

  return `${formatPercent(peak.value)} (T${Number(peak.month.slice(5, 7))})`
}
