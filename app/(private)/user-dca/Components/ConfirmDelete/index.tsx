'use client'
import { useState } from 'react'

import { formatNumber } from '../../helpers'

import DcaBotApi from '@/services/DcaBotApi'
import { UserDca } from '@/types/dcaBot'

type Props = {
  item: UserDca
  refetch: () => void
  onCancel: () => void
  onSuccess: () => void
}

const ConfirmDelete = ({ item, refetch, onCancel, onSuccess }: Props) => {
  const [error, setError] = useState('')
  const [isPending, setIsPending] = useState(false)

  const handleConfirm = async () => {
    setError('')
    setIsPending(true)

    try {
      await DcaBotApi.deleteUserDca(item._id)
      refetch()
      onSuccess()
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Không xoá được config')
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className='flex w-full flex-col gap-4'>
      <p className='text-sm text-gray-400'>Config sẽ bị xoá khỏi bot, không khôi phục được. Token đang giữ không bị bán. Bạn chắc chắn?</p>

      <p className='bg-gray-700 border border-gray-600 rounded-lg p-3 text-sm text-white'>
        {item.tokenInput} · {item.poolVersion || 'v3'} · capital {formatNumber(item.capital)} · token {formatNumber(item.amountToken)}
        <br />
        <span className='text-[11px] text-gray-400'>{item._id}</span>
      </p>

      {error && <p className='text-sm text-red-400'>{error}</p>}

      <div className='flex items-center justify-end gap-3 pt-1'>
        <button
          className='px-4 py-2 bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-lg text-sm text-white transition-colors disabled:opacity-40'
          disabled={isPending}
          type='button'
          onClick={onCancel}
        >
          Huỷ
        </button>
        <button
          className='px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm text-white transition-colors disabled:opacity-40'
          disabled={isPending}
          type='button'
          onClick={handleConfirm}
        >
          {isPending ? 'Đang xoá...' : 'Xoá'}
        </button>
      </div>
    </div>
  )
}

export default ConfirmDelete
