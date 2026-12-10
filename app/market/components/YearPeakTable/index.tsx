import { formatPeak } from '../../helpers'

import { MacroYear } from '@/hooks/tank-query/useMacro'
import { cn } from '@/utils/functions'

type Props = {
  years: MacroYear[]
  yearSelected?: string
  onSelect: (year: string) => void
}

const YearPeakTable = ({ years, yearSelected, onSelect }: Props) => {
  return (
    <div className='bg-gray-800 rounded-lg border border-gray-700 p-3 md:p-4'>
      <div className='flex flex-wrap items-center justify-between gap-2 mb-3'>
        <h2 className='text-lg font-bold text-white'>Đỉnh - đáy theo năm</h2>
        <span className='text-xs text-gray-400'>Bấm 1 năm để xem chi tiết từng tháng · (Tx) = tháng đạt đỉnh / đáy</span>
      </div>

      <div className='max-h-[480px] overflow-auto custom-scrollbar'>
        <table className='w-full whitespace-nowrap text-[12px] md:text-sm'>
          <thead className='sticky top-0 bg-gray-800'>
            <tr className='text-left text-gray-400 border-b border-gray-700'>
              <th className='py-2 pr-4'>Năm</th>
              <th className='py-2 pr-4'>Lãi suất Fed (đỉnh - đáy)</th>
              <th className='py-2 pr-4'>CPI YoY (đỉnh - đáy)</th>
              <th className='py-2 pr-4'>PCE YoY (đỉnh - đáy)</th>
            </tr>
          </thead>
          <tbody>
            {years.map((item) => (
              <tr
                key={item.year}
                className={cn('border-b border-gray-700/50 cursor-pointer hover:bg-gray-700/40', yearSelected === item.year && 'bg-blue-600/20')}
                onClick={() => onSelect(item.year)}
              >
                <td className='py-2 pr-4 font-semibold text-white'>
                  {item.year}
                  {item.months < 12 && <span className='ml-2 text-xs text-yellow-400'>({item.months} tháng)</span>}
                </td>
                <td className='py-2 pr-4 text-white'>
                  {formatPeak(item.fedRatePeak)} - {formatPeak(item.fedRateLow)}
                </td>
                <td className='py-2 pr-4 text-white'>
                  {formatPeak(item.cpiYoYPeak)} - {formatPeak(item.cpiYoYLow)}
                </td>
                <td className='py-2 pr-4 text-white'>
                  {formatPeak(item.pceYoYPeak)} - {formatPeak(item.pceYoYLow)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default YearPeakTable
