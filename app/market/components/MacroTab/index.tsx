import { useMemo, useState } from 'react'

import LatestCards from '../LatestCards'
import MacroChart from '../MacroChart'
import YearPeakTable from '../YearPeakTable'
import MonthTable from '../MonthTable'
import ViewModeToggle from '../ViewModeToggle'
import { RECENT_MONTHS } from '../../helpers'
import { VIEW_MODE } from '../../type'

import useMacro from '@/hooks/tank-query/useMacro'
import { MACRO_CACHE_TIME } from '@/constants/app'
import { formatTime } from '@/utils/functions'

const MacroTab = () => {
  const [mode, setMode] = useState<VIEW_MODE>(VIEW_MODE.Month)
  const [yearSelected, setYearSelected] = useState<string>()

  const { data, isLoading, isFetching, refetchForce } = useMacro()

  const yearFinal = useMemo(() => {
    if (!data?.years?.length) return null

    return data.years.find((item) => item.year === yearSelected) || data.years[0]
  }, [data?.years, yearSelected])

  const monthsOfYear = useMemo(() => {
    if (!data?.months || !yearFinal) return []

    return data.months.filter((item) => item.month.startsWith(`${yearFinal.year}-`))
  }, [data?.months, yearFinal])

  // 12 tháng gần nhất (có thể vắt qua 2 năm), đỉnh / đáy tính trong chính 12 tháng đó
  const recentMonths = useMemo(() => data?.months?.slice(-RECENT_MONTHS) || [], [data?.months])

  return (
    <div className='flex flex-col gap-4 md:gap-6'>
      <div className='flex flex-wrap items-center justify-between gap-3 md:gap-4'>
        <ViewModeToggle mode={mode} onChange={setMode} />
        <div className='order-last md:order-none w-full md:w-auto md:flex-1 text-xs text-gray-400'>
          Nguồn {data?.source || 'FRED'} · dữ liệu theo tháng · CPI / PCE tính YoY % · cache {MACRO_CACHE_TIME / 3600000} giờ
          {data?.updatedAt && ` · cập nhật ${formatTime(data.updatedAt)} · gọi lại sau ${formatTime(data.updatedAt + MACRO_CACHE_TIME)}`}
        </div>
        <button
          className='px-3 py-2 text-sm text-gray-300 bg-gray-700 border border-gray-600 rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed'
          disabled={isFetching}
          type='button'
          onClick={() => refetchForce()}
        >
          {isFetching ? 'Loading...' : 'Reload'}
        </button>
      </div>

      {isLoading && <div className='text-sm text-gray-400'>Đang tải dữ liệu FRED...</div>}

      {!isLoading && !data && <div className='text-sm text-gray-400'>No data</div>}

      {!isLoading && data && (
        <>
          <LatestCards months={data.months} />
          <MacroChart mode={mode} months={data.months} />
          {mode === VIEW_MODE.Month && <MonthTable months={recentMonths} peakNote='trong 12 tháng' title={`${RECENT_MONTHS} tháng gần nhất`} />}
          {mode === VIEW_MODE.Year && (
            <>
              <YearPeakTable yearSelected={yearFinal?.year} years={data.years} onSelect={setYearSelected} />
              {yearFinal && <MonthTable months={monthsOfYear} peakNote='trong năm' title={`Chi tiết năm ${yearFinal.year}`} />}
            </>
          )}
        </>
      )}
    </div>
  )
}

export default MacroTab
