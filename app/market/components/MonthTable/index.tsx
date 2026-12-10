import { BigNumber } from 'bignumber.js'

import { formatIndex, formatMonth, formatPercent } from '../../helpers'

import { MacroMonth } from '@/hooks/tank-query/useMacro'
import { cn } from '@/utils/functions'

type Props = {
  months: MacroMonth[]
  title: string
  peakNote: string
}

type Field = 'fedRate' | 'cpiYoY' | 'pceYoY'

const FIELDS: Field[] = ['fedRate', 'cpiYoY', 'pceYoY']

const MonthTable = ({ months, title, peakNote }: Props) => {
  // Đỉnh / đáy của từng cột trong danh sách đang hiển thị (tháng trùng giá trị đều được tô)
  const range = FIELDS.reduce(
    (acc, field) => {
      const values = months.map((item) => item[field]).filter((value): value is number => value !== null)

      acc[field] = values.length ? { max: BigNumber.max(...values), min: BigNumber.min(...values) } : null

      return acc
    },
    {} as Record<Field, { max: BigNumber; min: BigNumber } | null>
  )

  const getColor = (field: Field, value: number | null) => {
    const item = range[field]

    if (value === null || !item || item.max.eq(item.min)) return ''
    if (item.max.eq(value)) return 'font-bold text-green-400'
    if (item.min.eq(value)) return 'font-bold text-red-400'

    return ''
  }

  return (
    <div className='bg-gray-800 rounded-lg border border-gray-700 p-3 md:p-4'>
      <h2 className='text-lg font-bold text-white mb-3'>{title}</h2>

      <div className='overflow-auto custom-scrollbar'>
        <table className='w-full whitespace-nowrap text-[12px] md:text-sm'>
          <thead>
            <tr className='text-left text-gray-400 border-b border-gray-700'>
              <th className='py-2 pr-4'>Tháng</th>
              <th className='py-2 pr-4'>Lãi suất Fed</th>
              <th className='py-2 pr-4'>CPI (chỉ số)</th>
              <th className='py-2 pr-4'>CPI YoY</th>
              <th className='py-2 pr-4'>PCE (chỉ số)</th>
              <th className='py-2 pr-4'>PCE YoY</th>
            </tr>
          </thead>
          <tbody>
            {months.map((item) => (
              <tr key={item.month} className='border-b border-gray-700/50'>
                <td className='py-2 pr-4 text-white'>{formatMonth(item.month)}</td>
                <td className={cn('py-2 pr-4', getColor('fedRate', item.fedRate))}>{formatPercent(item.fedRate)}</td>
                <td className='py-2 pr-4 text-gray-400'>{formatIndex(item.cpi)}</td>
                <td className={cn('py-2 pr-4', getColor('cpiYoY', item.cpiYoY))}>{formatPercent(item.cpiYoY)}</td>
                <td className='py-2 pr-4 text-gray-400'>{formatIndex(item.pce)}</td>
                <td className={cn('py-2 pr-4', getColor('pceYoY', item.pceYoY))}>{formatPercent(item.pceYoY)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className='mt-2 text-xs text-gray-400'>
        <span className='font-bold text-green-400'>Xanh</span> = đỉnh · <span className='font-bold text-red-400'>Đỏ</span> = đáy {peakNote}
      </div>
    </div>
  )
}

export default MonthTable
