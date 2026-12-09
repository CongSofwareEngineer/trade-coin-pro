'use client'
import { useState } from 'react'

import UserDcaForm from './Components/UserDcaForm'
import CapitalForm from './Components/CapitalForm'
import ConfirmDelete from './Components/ConfirmDelete'
import UserDcaItem, { ROW_GRID_CLASS } from './Components/UserDcaItem'

import Pagination from '@/app/economy/Components/Pagination'
import { EmptyState, ErrorState, LoadingState } from '@/app/economy/Components/StateView'
import { DCA_DEFIS, DCA_PLATFORMS, DCA_TOKENS, USER_DCA_LIMIT } from '@/constants/dcaBot'
import useUserDca from '@/hooks/tank-query/useUserDca'
import useModal from '@/hooks/useModal'
import DcaBotApi from '@/services/DcaBotApi'
import { UserDca, UserDcaFilter } from '@/types/dcaBot'
import { cn } from '@/utils/functions'

const SELECT_CLASS =
  'px-3 py-1.5 bg-gray-700 border border-gray-600 rounded-lg text-[13px] text-white focus:outline-none focus:ring-2 focus:ring-blue-500'

const FILTERS: { key: keyof UserDcaFilter; label: string; options: { value: string; label: string }[] }[] = [
  { key: 'tokenInput', label: 'Token', options: DCA_TOKENS.map((token) => ({ value: token, label: token })) },
  {
    key: 'isPause',
    label: 'Trạng thái',
    options: [
      { value: 'false', label: 'Đang chạy' },
      { value: 'true', label: 'Tạm dừng' },
    ],
  },
  { key: 'defi', label: 'DeFi', options: DCA_DEFIS.map((defi) => ({ value: defi, label: defi })) },
  { key: 'platform', label: 'Platform', options: DCA_PLATFORMS.map((platform) => ({ value: platform.value, label: platform.label })) },
]

const UserDcaPage = () => {
  const [page, setPage] = useState(1)
  const [filter, setFilter] = useState<UserDcaFilter>({})
  const [pendingId, setPendingId] = useState('')
  const [actionError, setActionError] = useState('')

  const { openModal, closeModal } = useModal()
  const { list, total, totalPages, isLoading, isFetching, isError, error, refetch } = useUserDca({ page, filter })

  const handleFilter = (key: keyof UserDcaFilter, value: string) => {
    setFilter((previous) => ({ ...previous, [key]: value || undefined }))
    setPage(1)
  }

  const handleTogglePause = async (item: UserDca) => {
    setActionError('')
    setPendingId(item._id)

    try {
      await DcaBotApi.setPause(item._id, !item.isPause)
      await refetch()
    } catch (err) {
      console.error(err)
      setActionError(err instanceof Error ? err.message : 'Không đổi được trạng thái')
    } finally {
      setPendingId('')
    }
  }

  const openForm = (item?: UserDca) =>
    openModal({
      title: item ? `Sửa config ${item.tokenInput}` : 'Config DCA mới',
      classNames: { container: 'md:w-[760px]' },
      children: <UserDcaForm item={item} refetch={refetch} onCancel={() => closeModal()} onSuccess={() => closeModal()} />,
    })

  const openCapital = (item: UserDca) =>
    openModal({
      title: 'Cộng / rút vốn',
      children: <CapitalForm item={item} refetch={refetch} onCancel={() => closeModal()} onSuccess={() => closeModal()} />,
    })

  const openDelete = (item: UserDca) =>
    openModal({
      title: 'Xác nhận xoá',
      children: <ConfirmDelete item={item} refetch={refetch} onCancel={() => closeModal()} onSuccess={() => closeModal()} />,
    })

  const renderBody = () => {
    if (isLoading) return <LoadingState />
    if (isError) return <ErrorState message={error instanceof Error ? error.message : undefined} onRetry={() => refetch()} />
    if (list.length === 0) return <EmptyState message='Không có config nào khớp bộ lọc.' />

    return (
      <div className='bg-gray-800 border border-gray-700 rounded-lg divide-y divide-gray-700/60'>
        <div className={cn('hidden px-4 py-3 text-[11px] uppercase text-gray-400', ROW_GRID_CLASS)}>
          <span>Token</span>
          <span className='text-right'>Vùng giá</span>
          <span className='text-right'>Capital</span>
          <span className='text-right'>Initial capital</span>
          <span className='text-right'>Last price</span>
          <span className='text-right'>Thao tác</span>
        </div>
        {list.map((item) => (
          <UserDcaItem
            key={item._id}
            isPending={pendingId === item._id}
            item={item}
            onCapital={() => openCapital(item)}
            onDelete={() => openDelete(item)}
            onEdit={() => openForm(item)}
            onTogglePause={() => handleTogglePause(item)}
          />
        ))}
      </div>
    )
  }

  return (
    <div className='p-6 md:p-12 flex justify-center'>
      <div className='w-full max-w-7xl flex flex-col gap-6'>
        <div className='flex flex-wrap items-center gap-4'>
          <h1 className='text-2xl font-bold text-white'>User DCA</h1>
          {isFetching && !isLoading && <span className='text-[12px] text-gray-400'>Đang tải...</span>}
          <button
            className='ml-auto px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm text-white transition-colors'
            type='button'
            onClick={() => openForm()}
          >
            + Tạo config
          </button>
        </div>

        <div className='flex flex-wrap items-center gap-3'>
          {FILTERS.map((item) => (
            <select
              key={item.key}
              aria-label={item.label}
              className={SELECT_CLASS}
              value={filter[item.key] || ''}
              onChange={(event) => handleFilter(item.key, event.target.value)}
            >
              <option value=''>{item.label}: tất cả</option>
              {item.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ))}
        </div>

        {actionError && <p className='text-sm text-red-400'>{actionError}</p>}

        {renderBody()}

        <Pagination page={page} pageCount={totalPages} pageSize={USER_DCA_LIMIT} total={total} onChange={setPage} />
      </div>
    </div>
  )
}

export default UserDcaPage
