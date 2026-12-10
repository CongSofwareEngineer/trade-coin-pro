import { useMemo } from 'react'
import { BigNumber } from 'bignumber.js'

import { MACRO_FIELDS, formatMonth, formatPercent } from '../../helpers'

import { MacroMonth } from '@/hooks/tank-query/useMacro'

const LatestCards = ({ months }: { months: MacroMonth[] }) => {
  const cards = useMemo(() => {
    return MACRO_FIELDS.map((field) => {
      const list = months.filter((item) => item[field.key] !== null)
      const last = list[list.length - 1]
      const prev = list[list.length - 2]

      if (!last) return { ...field, value: null, month: '', change: null }

      const value = last[field.key] as number
      const change = prev
        ? BigNumber(value)
            .minus(prev[field.key] as number)
            .decimalPlaces(2)
            .toNumber()
        : null

      return { ...field, value, month: last.month, change }
    })
  }, [months])

  return (
    <div className='flex flex-wrap gap-3 md:gap-4'>
      {cards.map((card) => (
        <div key={card.key} className='flex-1 min-w-[220px] bg-gray-800 rounded-lg border border-gray-700 p-3 md:p-4'>
          <div className='text-gray-400 text-xs'>{card.label}</div>
          <div className='font-bold text-2xl' style={{ color: card.color }}>
            {formatPercent(card.value)}
          </div>
          <div className='mt-1 flex flex-wrap gap-3 text-xs text-gray-400'>
            <span>Tháng {formatMonth(card.month)}</span>
            {card.change !== null && (
              <span className={card.change > 0 ? 'text-red-400' : card.change < 0 ? 'text-green-400' : 'text-gray-400'}>
                {card.change > 0 ? '+' : ''}
                {card.change} điểm % so tháng trước
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export default LatestCards
