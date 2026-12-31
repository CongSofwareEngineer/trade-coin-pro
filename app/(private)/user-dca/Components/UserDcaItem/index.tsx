import { useState } from 'react'

import { formatNumber } from '../../helpers'

import { UserDca } from '@/types/dcaBot'
import { cn, formatTime } from '@/utils/functions'

// Dùng chung với dòng tiêu đề ở page.tsx để các cột thẳng hàng
export const ROW_GRID_CLASS = 'md:grid md:grid-cols-[70px_1.4fr_1fr_1fr_1fr_290px] md:items-center md:gap-4'

const ACTION_CLASS = 'px-2.5 py-1 border rounded-md text-[12px] transition-colors disabled:opacity-40'

type UserDcaItemProps = {
  item: UserDca
  isPending: boolean
  onEdit: () => void
  onCapital: () => void
  onTogglePause: () => void
  onDelete: () => void
}

const UserDcaItem = ({ item, isPending, onEdit, onCapital, onTogglePause, onDelete }: UserDcaItemProps) => {
  const [isExpanded, setIsExpanded] = useState(false)

  const mainFields = [
    { label: 'Vùng giá', value: `${formatNumber(item.minPrice)} – ${formatNumber(item.maxPrice)}` },
    { label: 'Capital', value: formatNumber(item.capital) },
    { label: 'Initial capital', value: formatNumber(item.initialCapital) },
    { label: 'Last price', value: formatNumber(item.lastHistoryPrice) },
  ]

  const detailFields = [
    { label: 'Pool', value: `${item.poolVersion || 'v3'} · ${item.poolVersion === 'v4' ? 'uni' : item.platform || 'uni'}` },
    { label: 'DeFi', value: item.defi || '—' },
    { label: 'Take profit', value: formatNumber(item.takeProfitPrice) },
    { label: 'Step size', value: formatNumber(item.stepSize) },
    { label: 'Token', value: formatNumber(item.amountToken) },
    { label: 'Stable', value: formatNumber(item.amountStable) },
    { label: 'Tạo lúc', value: formatTime(item.createdAt) },
  ]

  return (
    <div className='px-4 py-3 text-[13px] text-gray-200'>
      <div className={cn('flex flex-col gap-2', ROW_GRID_CLASS)}>
        <span className='font-semibold text-white text-[15px] md:text-[13px]'>{item.tokenInput}</span>

        {mainFields.map((field) => (
          <div key={field.label} className='flex items-center justify-between gap-3 md:block md:text-right'>
            <span className='md:hidden text-gray-400'>{field.label}</span>
            <span>{field.value}</span>
          </div>
        ))}

        <div className='flex flex-wrap gap-1.5 pt-1 md:pt-0 md:flex-nowrap md:justify-end whitespace-nowrap'>
          <button
            className={`${ACTION_CLASS} border-gray-600 bg-gray-700 hover:bg-gray-600 text-white`}
            disabled={isPending}
            type='button'
            onClick={onEdit}
          >
            Sửa
          </button>
          <button
            className={`${ACTION_CLASS} border-gray-600 bg-gray-700 hover:bg-gray-600 text-white`}
            disabled={isPending}
            type='button'
            onClick={onCapital}
          >
            Vốn
          </button>
          <button
            className={cn(
              ACTION_CLASS,
              item.isPause
                ? 'border-green-500/40 text-green-300 hover:bg-green-900/30'
                : 'border-yellow-500/40 text-yellow-300 hover:bg-yellow-900/30'
            )}
            disabled={isPending}
            type='button'
            onClick={onTogglePause}
          >
            {isPending ? '...' : item.isPause ? 'Chạy' : 'Dừng'}
          </button>
          <button
            className={`${ACTION_CLASS} border-red-500/40 text-red-300 hover:bg-red-900/30`}
            disabled={isPending}
            type='button'
            onClick={onDelete}
          >
            Xoá
          </button>
          <button
            aria-expanded={isExpanded}
            className={`${ACTION_CLASS} ml-auto md:ml-0 border-transparent text-blue-300 hover:bg-gray-700`}
            type='button'
            onClick={() => setIsExpanded((previous) => !previous)}
          >
            {isExpanded ? 'Thu gọn ▴' : 'Chi tiết ▾'}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className='mt-3 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 p-3 bg-gray-900/60 border border-gray-700 rounded-lg'>
          {detailFields.map((field) => (
            <div key={field.label} className='flex flex-col gap-0.5'>
              <span className='text-[11px] uppercase text-gray-400'>{field.label}</span>
              <span>{field.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default UserDcaItem
