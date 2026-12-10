import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BigNumber } from 'bignumber.js'

import { QUERY_KEY } from '@/constants/reactQuery'
import { LOCAL_STORE_KEY } from '@/constants/storage'
import { MACRO_CACHE_TIME } from '@/constants/app'
import { MACRO_ENDPOINT } from '@/constants/api'
import { getDataLocal, removeDataLocal, saveDataLocal } from '@/services/Storage'
import fetcher from '@/configs/fetcher'

export type MacroMonth = {
  month: string // YYYY-MM
  fedRate: number | null
  cpi: number | null
  cpiYoY: number | null
  pce: number | null
  pceYoY: number | null
}

export type MacroPeak = {
  value: number
  month: string
} | null

export type MacroYear = {
  year: string
  months: number
  fedRatePeak: MacroPeak
  cpiYoYPeak: MacroPeak
  pceYoYPeak: MacroPeak
  fedRateLow: MacroPeak
  cpiYoYLow: MacroPeak
  pceYoYLow: MacroPeak
}

export type MacroInfo = {
  source: string
  updatedAt: number
  months: MacroMonth[]
  years: MacroYear[]
}

export type MacroField = 'fedRate' | 'cpiYoY' | 'pceYoY'

const getCache = (): MacroInfo | null => {
  try {
    const cache = getDataLocal(LOCAL_STORE_KEY.MacroData)

    if (!cache?.updatedAt || !cache?.months?.length) return null

    // Số liệu theo tháng, gọi lại sau MACRO_CACHE_TIME (1 ngày)
    if (Date.now() - cache.updatedAt > MACRO_CACHE_TIME) return null

    return cache
  } catch (error) {
    console.error(error)

    return null
  }
}

// % thay đổi so với cùng tháng năm trước
const yoy = (now: number | null, before?: number | null) => {
  if (!now || !before) return null

  return BigNumber(now).minus(before).dividedBy(before).multipliedBy(100).decimalPlaces(2).toNumber()
}

const prevYearMonth = (month: string) => `${Number(month.slice(0, 4)) - 1}${month.slice(4)}`

export const findPeak = (list: MacroMonth[], field: MacroField): MacroPeak => {
  let peak: MacroPeak = null

  list.forEach((item) => {
    const value = item[field]

    if (value === null) return
    if (!peak || BigNumber(value).gt(peak.value)) peak = { value, month: item.month }
  })

  return peak
}

export const findLow = (list: MacroMonth[], field: MacroField): MacroPeak => {
  let low: MacroPeak = null

  list.forEach((item) => {
    const value = item[field]

    if (value === null) return
    if (!low || BigNumber(value).lt(low.value)) low = { value, month: item.month }
  })

  return low
}

export const buildMacro = (rows: { month: string; fedRate: number | null; cpi: number | null; pce: number | null }[]) => {
  const byMonth: Record<string, { cpi: number | null; pce: number | null }> = {}

  rows.forEach((item) => {
    byMonth[item.month] = item
  })

  const months: MacroMonth[] = rows.map((item) => {
    const before = byMonth[prevYearMonth(item.month)]

    return {
      month: item.month,
      fedRate: item.fedRate,
      cpi: item.cpi,
      cpiYoY: yoy(item.cpi, before?.cpi),
      pce: item.pce,
      pceYoY: yoy(item.pce, before?.pce),
    }
  })

  return { months, years: buildYears(months) }
}

// Đỉnh / đáy theo năm luôn tính lại từ months → cache cũ (thiếu field mới) vẫn hiện đủ
export const buildYears = (months: MacroMonth[]): MacroYear[] => {
  const groupYear: Record<string, MacroMonth[]> = {}

  months.forEach((item) => {
    const year = item.month.slice(0, 4)

    groupYear[year] = [...(groupYear[year] || []), item]
  })

  return (
    Object.keys(groupYear)
      .sort((a, b) => Number(b) - Number(a))
      .map((year) => ({
        year,
        months: groupYear[year].length,
        fedRatePeak: findPeak(groupYear[year], 'fedRate'),
        cpiYoYPeak: findPeak(groupYear[year], 'cpiYoY'),
        pceYoYPeak: findPeak(groupYear[year], 'pceYoY'),
        fedRateLow: findLow(groupYear[year], 'fedRate'),
        cpiYoYLow: findLow(groupYear[year], 'cpiYoY'),
        pceYoYLow: findLow(groupYear[year], 'pceYoY'),
      }))
      // Năm chỉ có chỉ số gốc (chưa tính được YoY) và không có lãi suất → bỏ
      .filter((item) => item.fedRatePeak || item.cpiYoYPeak || item.pceYoYPeak)
  )
}

const getData = async (): Promise<MacroInfo | null> => {
  const cache = getCache()

  if (cache) return cache

  try {
    const res = await fetcher({ url: MACRO_ENDPOINT.Proxy })
    const rows = res?.data?.rows || []

    if (!rows.length) return null

    const dataFinal: MacroInfo = {
      source: res?.data?.source || '',
      updatedAt: Date.now(),
      ...buildMacro(rows),
    }

    saveDataLocal(LOCAL_STORE_KEY.MacroData, dataFinal)

    return dataFinal
  } catch (error) {
    console.error(error)

    return null
  }
}

const useMacro = () => {
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: [QUERY_KEY.Macro],
    queryFn: getData,
    staleTime: MACRO_CACHE_TIME,
    refetchOnWindowFocus: false,
  })

  const dataFinal = useMemo(() => {
    if (!data?.months?.length) return null

    return { ...data, years: buildYears(data.months) }
  }, [data])

  const refetchForce = () => {
    removeDataLocal(LOCAL_STORE_KEY.MacroData)

    return refetch()
  }

  return {
    data: dataFinal,
    isLoading,
    isFetching,
    refetch,
    refetchForce,
  }
}

export default useMacro
