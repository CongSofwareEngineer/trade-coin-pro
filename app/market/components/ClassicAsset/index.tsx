import { useMemo, useState } from 'react'

import { MACRO_RANGES, RECENT_MONTHS, formatMonth, formatPercent, formatPrice } from '../../helpers'
import { VIEW_MODE } from '../../type'

import { ClassicAsset as ClassicAssetType, percent } from '@/hooks/tank-query/useClassic'
import LineChart from '@/components/LineChart'
import { cn } from '@/utils/functions'

type Props = {
  asset: ClassicAssetType
  label: string
  color: string
  mode: VIEW_MODE
}

const ClassicAsset = ({ asset, label, color, mode }: Props) => {
  const [range, setRange] = useState('10')

  const chart = useMemo(() => {
    const rangeConfig = MACRO_RANGES.find((item) => item.key === range)
    const monthsLimit = mode === VIEW_MODE.Month ? RECENT_MONTHS : rangeConfig?.months
    const list = monthsLimit ? asset.candles.slice(-monthsLimit) : asset.candles

    return {
      values: list.map((item) => item.close),
      labels: list.map((item) => formatMonth(item.month)),
    }
  }, [asset.candles, range, mode])

  // 12 nến tháng gần nhất, mới nhất lên đầu như bảng năm
  const recentMonths = useMemo(() => {
    return asset.candles
      .slice(-RECENT_MONTHS)
      .reverse()
      .map((item) => ({
        ...item,
        change: percent(item.close, item.open),
        range: percent(item.high, item.low),
      }))
  }, [asset.candles])

  return (
    <div className='bg-gray-800 rounded-lg border border-gray-700 p-3 md:p-4 flex flex-col gap-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h2 className='text-xl font-bold' style={{ color }}>
          {label}
        </h2>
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

      <div className='grid grid-cols-2 md:flex md:flex-wrap gap-4 md:gap-6 text-sm'>
        <div>
          <div className='text-gray-400 text-xs'>Giá hiện tại</div>
          <div className='text-white font-bold text-lg md:text-xl'>{formatPrice(asset.price)}</div>
        </div>
        <div>
          <div className='text-gray-400 text-xs'>ATH</div>
          <div className='text-white font-bold text-lg md:text-xl'>{formatPrice(asset.ath?.value)}</div>
          <div className='text-xs text-gray-400'>Tháng {formatMonth(asset.ath?.month)}</div>
        </div>
        <div>
          <div className='text-gray-400 text-xs'>So với ATH</div>
          <div className={cn('font-bold text-lg md:text-xl', asset.fromAth < 0 ? 'text-red-400' : 'text-green-400')}>
            {formatPercent(asset.fromAth)}
          </div>
        </div>
        <div>
          <div className='text-gray-400 text-xs'>Dữ liệu từ</div>
          <div className='text-white font-bold text-lg md:text-xl'>{formatMonth(asset.candles[0]?.month)}</div>
        </div>
      </div>

      {chart.values.length > 0 && (
        <LineChart color={color} data={chart.values} formatValue={(value) => formatPrice(value)} height={180} labels={chart.labels} />
      )}

      {mode === VIEW_MODE.Month && (
        <div className='overflow-auto custom-scrollbar'>
          <table className='w-full whitespace-nowrap text-[12px] md:text-sm font-bold'>
            <thead>
              <tr className='text-left text-gray-400 border-b border-gray-700'>
                <th className='py-2 pr-4'>Tháng</th>
                <th className='py-2 pr-4'>Đỉnh</th>
                <th className='py-2 pr-4'>Đáy</th>
                <th className='py-2 pr-4'>Biên độ</th>
                <th className='py-2 pr-4'>Mở cửa → Đóng cửa</th>
                <th className='py-2 pr-4'>% tháng</th>
              </tr>
            </thead>
            <tbody>
              {recentMonths.map((item) => (
                <tr key={item.month} className='border-b border-gray-700/50'>
                  <td className='py-2 pr-4 text-white'>{formatMonth(item.month)}</td>
                  <td className='py-2 pr-4 text-green-400'>{formatPrice(item.high)}</td>
                  <td className='py-2 pr-4 text-red-400'>{formatPrice(item.low)}</td>
                  <td className='py-2 pr-4 text-gray-300'>{formatPercent(item.range)}</td>
                  <td className='py-2 pr-4 text-gray-400'>
                    {formatPrice(item.open)} → {formatPrice(item.close)}
                  </td>
                  <td className={cn('py-2 pr-4', item.change < 0 ? 'text-red-400' : 'text-green-400')}>{formatPercent(item.change)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {mode === VIEW_MODE.Year && (
        <div className='max-h-[420px] overflow-auto custom-scrollbar'>
          <table className='w-full whitespace-nowrap text-[12px] md:text-sm font-bold'>
            <thead className='sticky top-0 bg-gray-800'>
              <tr className='text-left text-gray-400 border-b border-gray-700'>
                <th className='py-2 pr-4'>Năm</th>
                <th className='py-2 pr-4'>Đỉnh</th>
                <th className='py-2 pr-4'>Đáy</th>
                <th className='py-2 pr-4'>Biên độ</th>
                <th className='py-2 pr-4'>Mở cửa → Đóng cửa</th>
                <th className='py-2 pr-4'>% năm</th>
              </tr>
            </thead>
            <tbody>
              {asset.years.map((item) => (
                <tr key={item.year} className='border-b border-gray-700/50'>
                  <td className='py-2 pr-4 text-white'>
                    {item.year}
                    {item.months < 12 && <span className='ml-2 text-xs text-yellow-400'>({item.months} tháng)</span>}
                  </td>
                  <td className='py-2 pr-4 text-green-400'>
                    {formatPrice(item.high.value)} <span className='text-xs text-gray-400'>(T{Number(item.high.month.slice(5, 7))})</span>
                  </td>
                  <td className='py-2 pr-4 text-red-400'>
                    {formatPrice(item.low.value)} <span className='text-xs text-gray-400'>(T{Number(item.low.month.slice(5, 7))})</span>
                  </td>
                  <td className='py-2 pr-4 text-gray-300'>{formatPercent(item.range)}</td>
                  <td className='py-2 pr-4 text-gray-400'>
                    {formatPrice(item.open)} → {formatPrice(item.close)}
                  </td>
                  <td className={cn('py-2 pr-4', item.change < 0 ? 'text-red-400' : 'text-green-400')}>{formatPercent(item.change)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default ClassicAsset
