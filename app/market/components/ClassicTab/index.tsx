import { useState } from 'react'

import ClassicAsset from '../ClassicAsset'
import ViewModeToggle from '../ViewModeToggle'
import { VIEW_MODE } from '../../type'

import useClassic from '@/hooks/tank-query/useClassic'
import { CLASSIC_ASSETS, CLASSIC_CACHE_TIME } from '@/constants/app'
import { formatTime } from '@/utils/functions'

const ClassicTab = () => {
  const [mode, setMode] = useState<VIEW_MODE>(VIEW_MODE.Month)

  const { data, isLoading, isFetching, refetchForce } = useClassic()

  return (
    <div className='flex flex-col gap-4 md:gap-6'>
      <div className='flex flex-wrap items-center justify-between gap-3 md:gap-4'>
        <ViewModeToggle mode={mode} onChange={setMode} />
        <div className='order-last md:order-none w-full md:w-auto md:flex-1 text-xs text-gray-400'>
          Nguồn {data?.source || 'Yahoo Finance'} · nến tháng (đỉnh = high, đáy = low) · vàng = futures COMEX GC=F · cache{' '}
          {CLASSIC_CACHE_TIME / 3600000} giờ
          {data?.updatedAt && ` · cập nhật ${formatTime(data.updatedAt)} · gọi lại sau ${formatTime(data.updatedAt + CLASSIC_CACHE_TIME)}`}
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

      {isLoading && <div className='text-sm text-gray-400'>Đang tải S&P 500 / vàng...</div>}

      {!isLoading && !data && <div className='text-sm text-gray-400'>No data</div>}

      {!isLoading &&
        data &&
        CLASSIC_ASSETS.map((config) => {
          const asset = data.assets.find((item) => item.key === config.key)

          if (!asset) return null

          return <ClassicAsset key={config.key} asset={asset} color={config.color} label={config.label} mode={mode} />
        })}
    </div>
  )
}

export default ClassicTab
