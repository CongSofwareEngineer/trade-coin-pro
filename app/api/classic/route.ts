import { CLASSIC_ASSETS, CLASSIC_CACHE_TIME } from '@/constants/app'
import { CLASSIC_ENDPOINT } from '@/constants/api'
import fetcher from '@/configs/fetcher'

type CandleMonth = {
  month: string // YYYY-MM
  open: number
  high: number
  low: number
  close: number
}

// Nến tháng từ Yahoo. Dùng period1/period2: range=max bị Yahoo gộp thưa (không đủ tháng)
const getCandles = async (symbol: string): Promise<CandleMonth[]> => {
  const period2 = Math.floor(Date.now() / 1000)
  const res = await fetcher({
    url: `${CLASSIC_ENDPOINT.Chart}/${encodeURIComponent(symbol)}?interval=1mo&period1=0&period2=${period2}`,
    headers: { 'user-agent': 'Mozilla/5.0' },
    next: { revalidate: CLASSIC_CACHE_TIME / 1000 },
  })

  const result = res?.data?.chart?.result?.[0]
  const timestamps: number[] = result?.timestamp || []
  const quote = result?.indicators?.quote?.[0] || {}
  const byMonth: Record<string, CandleMonth> = {}

  timestamps.forEach((time, index) => {
    const high = quote.high?.[index]
    const low = quote.low?.[index]
    const close = quote.close?.[index]

    if (!high || !low || !close) return

    // Nến tháng mở lúc 00:00 New York = 04:00/05:00 UTC (DST). +12h để luôn rơi đúng ngày 01, không lệch tháng
    const month = new Date((time + 12 * 3600) * 1000).toISOString().slice(0, 7)

    // Tháng hiện tại Yahoo trả 2 record (nến tháng + giá live) → record sau ghi đè
    byMonth[month] = {
      month,
      open: quote.open?.[index] || close,
      high,
      low,
      close,
    }
  })

  return Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month))
}

export async function GET() {
  try {
    const list = await Promise.allSettled(CLASSIC_ASSETS.map((asset) => getCandles(asset.symbol)))
    const assets: Record<string, CandleMonth[]> = {}

    list.forEach((item, index) => {
      if (item.status === 'rejected') {
        console.error('Yahoo error', CLASSIC_ASSETS[index].symbol, item.reason)

        return
      }

      assets[CLASSIC_ASSETS[index].key] = item.value
    })

    if (Object.values(assets).every((item) => !item?.length)) {
      return new Response(
        JSON.stringify({
          error: 'Can not get classic market data',
        }),
        {
          status: 500,
        }
      )
    }

    return new Response(
      JSON.stringify({
        data: {
          source: 'Yahoo Finance',
          assets,
        },
      }),
      {
        status: 200,
      }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({
        error,
      }),
      {
        status: 500,
      }
    )
  }
}
