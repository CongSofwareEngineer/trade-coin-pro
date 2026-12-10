import { useQuery } from '@tanstack/react-query'
import { BigNumber } from 'bignumber.js'

import { QUERY_KEY } from '@/constants/reactQuery'
import { LOCAL_STORE_KEY } from '@/constants/storage'
import { CLASSIC_ASSETS, CLASSIC_CACHE_TIME } from '@/constants/app'
import { CLASSIC_ENDPOINT } from '@/constants/api'
import { getDataLocal, removeDataLocal, saveDataLocal } from '@/services/Storage'
import fetcher from '@/configs/fetcher'

export type ClassicCandle = {
  month: string // YYYY-MM
  open: number
  high: number
  low: number
  close: number
}

export type ClassicPoint = {
  value: number
  month: string
}

export type ClassicYear = {
  year: string
  months: number
  high: ClassicPoint // đỉnh năm (high cao nhất của nến tháng)
  low: ClassicPoint // đáy năm (low thấp nhất của nến tháng)
  open: number
  close: number
  change: number // % close cuối năm so với open đầu năm
  range: number // % biên độ đỉnh / đáy
}

export type ClassicAsset = {
  key: string
  candles: ClassicCandle[]
  years: ClassicYear[]
  ath: ClassicPoint | null
  price: number
  fromAth: number // % giá hiện tại so với ATH
}

export type ClassicInfo = {
  source: string
  updatedAt: number
  assets: ClassicAsset[]
}

const getCache = (): ClassicInfo | null => {
  try {
    const cache = getDataLocal(LOCAL_STORE_KEY.ClassicData)

    if (!cache?.updatedAt || !cache?.assets?.length) return null

    // Nến tháng, gọi lại sau CLASSIC_CACHE_TIME (1 ngày)
    if (Date.now() - cache.updatedAt > CLASSIC_CACHE_TIME) return null

    return cache
  } catch (error) {
    console.error(error)

    return null
  }
}

export const percent = (now: number, before: number) => {
  if (!before) return 0

  return BigNumber(now).minus(before).dividedBy(before).multipliedBy(100).decimalPlaces(2).toNumber()
}

export const buildAsset = (key: string, candles: ClassicCandle[]): ClassicAsset => {
  const groupYear: Record<string, ClassicCandle[]> = {}
  let ath: ClassicPoint | null = null

  candles.forEach((item) => {
    const year = item.month.slice(0, 4)

    groupYear[year] = [...(groupYear[year] || []), item]
    if (!ath || BigNumber(item.high).gt(ath.value)) ath = { value: item.high, month: item.month }
  })

  const years: ClassicYear[] = Object.keys(groupYear)
    .sort((a, b) => Number(b) - Number(a))
    .map((year) => {
      const list = groupYear[year]
      let high: ClassicPoint = { value: list[0].high, month: list[0].month }
      let low: ClassicPoint = { value: list[0].low, month: list[0].month }

      list.forEach((item) => {
        if (BigNumber(item.high).gt(high.value)) high = { value: item.high, month: item.month }
        if (BigNumber(item.low).lt(low.value)) low = { value: item.low, month: item.month }
      })

      const open = list[0].open
      const close = list[list.length - 1].close

      return {
        year,
        months: list.length,
        high,
        low,
        open,
        close,
        change: percent(close, open),
        range: percent(high.value, low.value),
      }
    })

  const price = candles[candles.length - 1]?.close || 0
  const athFinal = ath as ClassicPoint | null

  return {
    key,
    candles,
    years,
    ath: athFinal,
    price,
    fromAth: athFinal ? percent(price, athFinal.value) : 0,
  }
}

const getData = async (): Promise<ClassicInfo | null> => {
  const cache = getCache()

  if (cache) return cache

  try {
    const res = await fetcher({ url: CLASSIC_ENDPOINT.Proxy })
    const assetsRaw = res?.data?.assets || {}

    const assets = CLASSIC_ASSETS.filter((asset) => assetsRaw[asset.key]?.length > 0).map((asset) => buildAsset(asset.key, assetsRaw[asset.key]))

    if (!assets.length) return null

    const dataFinal: ClassicInfo = {
      source: res?.data?.source || '',
      updatedAt: Date.now(),
      assets,
    }

    saveDataLocal(LOCAL_STORE_KEY.ClassicData, dataFinal)

    return dataFinal
  } catch (error) {
    console.error(error)

    return null
  }
}

const useClassic = () => {
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: [QUERY_KEY.Classic],
    queryFn: getData,
    staleTime: CLASSIC_CACHE_TIME,
    refetchOnWindowFocus: false,
  })

  const refetchForce = () => {
    removeDataLocal(LOCAL_STORE_KEY.ClassicData)

    return refetch()
  }

  return {
    data: data || null,
    isLoading,
    isFetching,
    refetch,
    refetchForce,
  }
}

export default useClassic
