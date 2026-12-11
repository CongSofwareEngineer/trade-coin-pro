import { MACRO_CACHE_TIME, MACRO_TIMEOUT_MS } from '@/constants/app'
import { MACRO_ENDPOINT } from '@/constants/api'

// FRED treo request từ IP Vercel (AWS) → lấy qua backend DCA bot (Koyeb) `GET /macro`, key FRED nằm bên đó
export async function GET() {
  try {
    const res = await fetch(MACRO_ENDPOINT.DcaBot, {
      next: { revalidate: MACRO_CACHE_TIME / 1000 },
      signal: AbortSignal.timeout(MACRO_TIMEOUT_MS),
    })

    const json = res.ok ? await res.json() : null
    const rows = json?.data?.rows || []

    if (rows.length === 0) {
      console.error('Macro error', res.status)

      return new Response(
        JSON.stringify({
          error: 'Can not get macro data',
        }),
        {
          status: 500,
        }
      )
    }

    return new Response(
      JSON.stringify({
        data: {
          source: json?.data?.source || 'FRED',
          rows,
        },
      }),
      {
        status: 200,
      }
    )
  } catch (error) {
    console.error('Macro error', error)

    return new Response(
      JSON.stringify({
        error: 'Can not get macro data',
      }),
      {
        status: 500,
      }
    )
  }
}
