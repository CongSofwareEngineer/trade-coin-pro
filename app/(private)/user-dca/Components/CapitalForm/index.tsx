'use client'
import { BigNumber } from 'bignumber.js'
import { FormEvent, useMemo, useState } from 'react'

import { formatNumber, isValidNumber } from '../../helpers'

import DcaBotApi from '@/services/DcaBotApi'
import { UserDca } from '@/types/dcaBot'

type Props = {
  item: UserDca
  refetch: () => void
  onCancel: () => void
  onSuccess: () => void
}

const CapitalForm = ({ item, refetch, onCancel, onSuccess }: Props) => {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState('')
  const [isPending, setIsPending] = useState(false)

  const preview = useMemo(() => {
    const value = amount.trim()

    if (!value || !isValidNumber(value)) return null

    return {
      capital: BigNumber(item.capital || 0).plus(value),
      initialCapital: BigNumber(item.initialCapital || 0).plus(value),
    }
  }, [amount, item])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    const value = amount.trim()

    if (!value || !isValidNumber(value) || BigNumber(value).eq(0)) {
      setError('Amount phải là số khác 0 (số âm để rút bớt)')

      return
    }

    if (preview?.capital.lt(0) || preview?.initialCapital.lt(0)) {
      setError('Vốn sau khi rút không được âm')

      return
    }

    setError('')
    setIsPending(true)

    try {
      await DcaBotApi.updateCapital(item._id, value)
      refetch()
      onSuccess()
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Không cập nhật được vốn')
    } finally {
      setIsPending(false)
    }
  }

  return (
    <form className='flex w-full flex-col gap-4' onSubmit={handleSubmit}>
      <p className='text-sm text-gray-400'>Cộng amount (USD) vào cả Capital và Initial capital của config {item.tokenInput}.</p>

      <div className='flex flex-col gap-1.5'>
        <label className='text-sm font-medium text-gray-300' htmlFor='user-dca-capital-amount'>
          Amount (USD)
        </label>
        <input
          className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-[14px] text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
          id='user-dca-capital-amount'
          inputMode='decimal'
          placeholder='100 hoặc -50'
          type='text'
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
      </div>

      <div className='grid grid-cols-2 gap-2 bg-gray-700 border border-gray-600 rounded-lg p-3 text-[13px]'>
        <span className='text-gray-400'>Capital</span>
        <span className='text-right text-white'>
          {formatNumber(item.capital)}
          {preview && ` → ${formatNumber(preview.capital.toFixed())}`}
        </span>
        <span className='text-gray-400'>Initial capital</span>
        <span className='text-right text-white'>
          {formatNumber(item.initialCapital)}
          {preview && ` → ${formatNumber(preview.initialCapital.toFixed())}`}
        </span>
      </div>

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
          className='px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm text-white transition-colors disabled:opacity-40'
          disabled={isPending}
          type='submit'
        >
          {isPending ? 'Đang lưu...' : 'Cập nhật vốn'}
        </button>
      </div>
    </form>
  )
}

export default CapitalForm
