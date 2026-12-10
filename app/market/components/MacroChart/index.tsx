import { useMemo, useState } from 'react'

import { MACRO_FIELDS, MACRO_RANGES, RECENT_MONTHS, formatMonth, formatPercent } from '../../helpers'
import { VIEW_MODE } from '../../type'

import { MacroField, MacroMonth } from '@/hooks/tank-query/useMacro'
import LineChart from '@/components/LineChart'
import { cn } from '@/utils/functions'

const MacroChart = ({ months, mode }: { months: MacroMonth[]; mode: VIEW_MODE }) => {
  const [field, setField] = useState<MacroField>('fedRate')
  const [range, setRange] = useState('10')

  const fieldConfig = MACRO_FIELDS.find((item) => item.key === field) || MACRO_FIELDS[0]

  const chart = useMemo(() => {
    const rangeConfig = MACRO_RANGES.find((item) => item.key === range)
    const list = months.filter((item) => item[field] !== null)
    const monthsLimit = mode === VIEW_MODE.Month ? RECENT_MONTHS : rangeConfig?.months
    const listFinal = monthsLimit ? list.slice(-monthsLimit) : list

    return {
      values: listFinal.map((item) => item[field] as number),
      labels: listFinal.map((item) => formatMonth(item.month)),
    }
  }, [months, field, range, mode])

  return (
    <div className='bg-gray-800 rounded-lg border border-gray-700 p-3 md:p-4'>
      <div className='flex flex-wrap items-center justify-between gap-3 mb-3'>
        <div className='flex flex-wrap gap-1 bg-gray-900 border border-gray-700 rounded-lg p-1'>
          {MACRO_FIELDS.map((item) => (
            <button
              key={item.key}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs transition-colors',
                field === item.key ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
              )}
              type='button'
              onClick={() => setField(item.key)}
            >
              {item.short}
            </button>
          ))}
        </div>

        {mode === VIEW_MODE.Month && <span className='text-xs text-gray-400'>{RECENT_MONTHS} tháng gần nhất</span>}
        {mode === VIEW_MODE.Year && (
          <div className='flex flex-wrap gap-1 bg-gray-900 border border-gray-700 rounded-lg p-1'>
            {MACRO_RANGES.map((item) => (
              <button
                key={item.key}
                className={cn(
                  'px-3 py-1.5 rounded-md text-xs transition-colors',
                  range === item.key ? 'bg-gray-600 text-white' : 'text-gray-400 hover:text-white'
                )}
                type='button'
                onClick={() => setRange(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {chart.values.length > 0 ? (
        <LineChart
          color={fieldConfig.color}
          data={chart.values}
          formatValue={(value) => formatPercent(value)}
          gridValues={[0]}
          height={200}
          labels={chart.labels}
        />
      ) : (
        <div className='text-sm text-gray-400'>Không có dữ liệu {fieldConfig.short}</div>
      )}
    </div>
  )
}

export default MacroChart
