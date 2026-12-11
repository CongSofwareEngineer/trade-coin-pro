import { MACRO_CACHE_TIME, MACRO_SERIES, MACRO_START_DATE, MACRO_TIMEOUT_MS } from '@/constants/app'
import { MACRO_ENDPOINT } from '@/constants/api'

// Dùng fetch trực tiếp để có `next.revalidate` + `signal` timeout; không log URL vì chứa api_key
const getSeries = async (seriesId: string): Promise<Record<string, number>> => {
  const query = new URLSearchParams({
    series_id: seriesId,
    api_key: process.env.FRED_API_KEY,
    file_type: 'json',
    observation_start: MACRO_START_DATE,
  })

  const res = await fetch(`${MACRO_ENDPOINT.FredObservations}?${query.toString()}`, {
    next: { revalidate: MACRO_CACHE_TIME / 1000 },
    signal: AbortSignal.timeout(MACRO_TIMEOUT_MS),
  })

  if (!res.ok) throw new Error(`FRED ${seriesId} ${res.status}`)

  const json = await res.json()
  const result: Record<string, number> = {}

  ;(json?.observations || []).forEach((item: { date?: string; value?: string }) => {
    const { date, value } = item

    // FRED dùng "." cho tháng chưa có số liệu
    if (!date || !value || value === '.' || isNaN(Number(value))) return

    result[date.slice(0, 7)] = Number(value)
  })

  return result
}

export async function GET() {
  if (!process.env.FRED_API_KEY) {
    console.error('FRED error', 'missing FRED_API_KEY')

    return new Response(
      JSON.stringify({
        error: 'Can not get macro data',
      }),
      {
        status: 500,
      }
    )
  }

  try {
    const [fedRate, cpi, pce] = await Promise.allSettled([getSeries(MACRO_SERIES.FedRate), getSeries(MACRO_SERIES.Cpi), getSeries(MACRO_SERIES.Pce)])

    const fedRateData = fedRate.status === 'fulfilled' ? fedRate.value : {}
    const cpiData = cpi.status === 'fulfilled' ? cpi.value : {}
    const pceData = pce.status === 'fulfilled' ? pce.value : {}

    ;[fedRate, cpi, pce].forEach((item) => {
      if (item.status === 'rejected') console.error('FRED error', item.reason)
    })

    const months = Array.from(new Set([...Object.keys(fedRateData), ...Object.keys(cpiData), ...Object.keys(pceData)])).sort()

    if (months.length === 0) {
      return new Response(
        JSON.stringify({
          error: 'Can not get macro data',
        }),
        {
          status: 500,
        }
      )
    }

    const rows = months.map((month) => ({
      month,
      fedRate: fedRateData[month] ?? null,
      cpi: cpiData[month] ?? null,
      pce: pceData[month] ?? null,
    }))

    return new Response(
      JSON.stringify({
        data: {
          source: 'FRED',
          rows,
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
