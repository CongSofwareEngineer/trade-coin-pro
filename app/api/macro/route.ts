import { MACRO_CACHE_TIME, MACRO_SERIES, MACRO_START_DATE } from '@/constants/app'
import { MACRO_ENDPOINT } from '@/constants/api'

// FRED trả CSV "observation_date,SERIES" nên không dùng fetcher (fetcher luôn .json())
const getSeries = async (seriesId: string): Promise<Record<string, number>> => {
  const res = await fetch(`${MACRO_ENDPOINT.FredCsv}?id=${seriesId}&cosd=${MACRO_START_DATE}`, {
    next: { revalidate: MACRO_CACHE_TIME / 1000 },
  })

  if (!res.ok) throw new Error(`FRED ${seriesId} ${res.status}`)

  const text = await res.text()
  const result: Record<string, number> = {}

  text
    .split('\n')
    .slice(1)
    .forEach((line) => {
      const [date, value] = line.trim().split(',')

      // FRED dùng "." cho tháng chưa có số liệu
      if (!date || !value || value === '.' || isNaN(Number(value))) return

      result[date.slice(0, 7)] = Number(value)
    })

  return result
}

export async function GET() {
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
