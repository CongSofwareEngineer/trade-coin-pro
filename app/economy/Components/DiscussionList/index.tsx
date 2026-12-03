'use client'
import { useEffect, useRef, useState } from 'react'

import FieldValue from '../FieldValue'

import { EditIcon } from '@/components/Icons'
import { DiscussionField, DiscussionItem } from '@/types/economy'
import { isAutoDateField, valueOf } from '@/utils/economy'
import { cn } from '@/utils/functions'

// Cards taller than this get clamped with a "Xem thêm" toggle
const COLLAPSED_HEIGHT = 280

type Props = {
  fields: DiscussionField[]
  items: DiscussionItem[]
  canWrite: boolean
  activeTag: string
  onTagClick: (tag: string) => void
  onEdit: (item: DiscussionItem) => void
  onDelete: (item: DiscussionItem) => void
}

type CardProps = Omit<Props, 'fields' | 'items'> & {
  item: DiscussionItem
  headerField?: DiscussionField
  bodyFields: DiscussionField[]
}

const ChevronIcon = ({ isUp }: { isUp: boolean }) => (
  <svg
    aria-hidden
    className={cn('w-4 h-4 transition-transform', isUp && 'rotate-180')}
    fill='none'
    stroke='currentColor'
    strokeWidth={2.2}
    viewBox='0 0 24 24'
  >
    <path d='M6 9l6 6 6-6' strokeLinecap='round' strokeLinejoin='round' />
  </svg>
)

const DiscussionCard = ({ item, headerField, bodyFields, canWrite, activeTag, onTagClick, onEdit, onDelete }: CardProps) => {
  const cardRef = useRef<HTMLLIElement>(null)
  const bodyRef = useRef<HTMLDListElement>(null)
  const [isOverflow, setIsOverflow] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    const body = bodyRef.current

    if (!body) return

    const measure = () => setIsOverflow(body.scrollHeight > COLLAPSED_HEIGHT)

    measure()
    const observer = new ResizeObserver(measure)

    observer.observe(body)

    return () => observer.disconnect()
  }, [item])

  const isClamped = isOverflow && !isExpanded

  const handleToggle = () => {
    // Collapsing a long card would leave the reader far below it, so bring its top back into view
    if (isExpanded) cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setIsExpanded(!isExpanded)
  }

  return (
    <li ref={cardRef} className='flex flex-col gap-4 bg-gray-800 border border-gray-700 rounded-lg p-5 scroll-mt-4'>
      <div className='flex items-center gap-3 border-b border-gray-700 pb-3'>
        <span className='flex-1 text-lg font-bold text-white'>{valueOf(item, headerField) || '—'}</span>

        <div className='flex shrink-0 items-center gap-2'>
          {isOverflow && (
            <button
              aria-expanded={isExpanded}
              aria-label={isExpanded ? 'Thu gọn' : 'Xem thêm'}
              className='flex items-center justify-center w-9 h-9 bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-lg text-blue-400 transition-colors'
              type='button'
              onClick={handleToggle}
            >
              <ChevronIcon isUp={isExpanded} />
            </button>
          )}

          {canWrite && (
            <>
              <button
                aria-label='Sửa'
                className='flex items-center justify-center w-9 h-9 bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-lg transition-colors'
                type='button'
                onClick={() => onEdit(item)}
              >
                <EditIcon />
              </button>
              <button
                className='px-3 py-2 bg-gray-700 hover:bg-red-600 border border-gray-600 rounded-lg text-[11px] uppercase text-gray-300 transition-colors'
                type='button'
                onClick={() => onDelete(item)}
              >
                Xoá
              </button>
            </>
          )}
        </div>
      </div>

      <div className='relative'>
        <dl ref={bodyRef} className='flex flex-col gap-4 overflow-hidden' style={{ maxHeight: isClamped ? COLLAPSED_HEIGHT : undefined }}>
          {bodyFields.map((field) => (
            <div key={field.key} className='flex flex-col gap-1.5'>
              <dt className='text-[11px] font-bold uppercase text-blue-400'>{field.key}</dt>
              <dd className={cn('text-[15px] text-gray-300', field.role === 'date' && 'text-gray-400')}>
                <FieldValue activeTag={activeTag} field={field} item={item} onTagClick={onTagClick} />
              </dd>
            </div>
          ))}
        </dl>

        {isClamped && (
          <span aria-hidden className='pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-gray-800 to-transparent' />
        )}
      </div>

      {isOverflow && (
        <button
          className='flex items-center justify-center gap-1.5 -mt-1 py-2 border border-gray-700 hover:bg-gray-700/60 rounded-lg text-[13px] font-medium text-blue-400 transition-colors'
          type='button'
          onClick={handleToggle}
        >
          {isExpanded ? 'Thu gọn' : 'Xem thêm'}
          <ChevronIcon isUp={isExpanded} />
        </button>
      )}
    </li>
  )
}

/**
 * Mobile view: no columns and no sideways scrolling. Each record is one block,
 * every column stacked as a bold label over its value. Long blocks are clamped behind "Xem thêm".
 */
const DiscussionList = ({ fields, items, canWrite, activeTag, onTagClick, onEdit, onDelete }: Props) => {
  // The owner's own date column becomes the heading of the block
  const headerField = fields.find((field) => field.role === 'date' && !isAutoDateField(field))
  const bodyFields = fields.filter((field) => field.key !== headerField?.key && field.role !== 'id')

  return (
    <ul className='flex flex-col gap-4'>
      {items.map((item) => (
        <DiscussionCard
          key={item.row}
          activeTag={activeTag}
          bodyFields={bodyFields}
          canWrite={canWrite}
          headerField={headerField}
          item={item}
          onDelete={onDelete}
          onEdit={onEdit}
          onTagClick={onTagClick}
        />
      ))}
    </ul>
  )
}

export default DiscussionList
