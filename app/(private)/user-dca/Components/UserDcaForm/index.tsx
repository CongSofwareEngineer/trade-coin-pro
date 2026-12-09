'use client'
import { FormEvent, useMemo, useState } from 'react'

import { buildPayload, getInitialValues, validateValues } from '../../helpers'

import { DCA_DEFIS, DCA_PLATFORMS, DCA_POOL_VERSIONS, DCA_TOKENS, USER_DCA_NUMBER_FIELDS } from '@/constants/dcaBot'
import DcaBotApi from '@/services/DcaBotApi'
import { UserDca } from '@/types/dcaBot'

const INPUT_CLASS =
  'w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-[13px] md:text-[14px] text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-40'

// field bot tự cập nhật sau mỗi lệnh
const BOT_MANAGED_KEYS = ['capital', 'amountStable', 'amountToken', 'lastHistoryPrice']

type Props = {
  /** Undefined là tạo mới */
  item?: UserDca
  refetch: () => void
  onCancel: () => void
  onSuccess: () => void
}

const UserDcaForm = ({ item, refetch, onCancel, onSuccess }: Props) => {
  const initialValues = useMemo(() => getInitialValues(item), [item])

  const [values, setValues] = useState(initialValues)
  const [error, setError] = useState('')
  const [isPending, setIsPending] = useState(false)

  const isV4 = values.poolVersion === 'v4'

  const handleChange = (key: string, value: string) =>
    setValues((previous) => {
      // chọn v4 thì platform hiển thị Uniswap luôn
      if (key === 'poolVersion' && value === 'v4') return { ...previous, poolVersion: value, platform: 'uni' }

      return { ...previous, [key]: value }
    })

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    const message = validateValues(values, item)

    if (message) {
      setError(message)

      return
    }

    const payload = buildPayload(values, item)

    if (item && Object.keys(payload).length === 0) {
      setError('Chưa có thay đổi nào')

      return
    }

    setError('')
    setIsPending(true)

    try {
      if (item) await DcaBotApi.updateUserDca(item._id, payload)
      else await DcaBotApi.createUserDca(payload)

      refetch()
      onSuccess()
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Không lưu được config')
    } finally {
      setIsPending(false)
    }
  }

  const renderSelect = (key: string, label: string, options: readonly { value: string; label: string }[], disabled = false) => (
    <div className='flex flex-col gap-1.5'>
      <label className='text-sm font-medium text-gray-300' htmlFor={`user-dca-${key}`}>
        {label}
      </label>
      <select
        className={INPUT_CLASS}
        disabled={disabled}
        id={`user-dca-${key}`}
        value={values[key] || ''}
        onChange={(event) => handleChange(key, event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )

  return (
    <form className='flex w-full flex-col gap-4' onSubmit={handleSubmit}>
      {item && (
        <p className='bg-gray-700 border border-yellow-500/40 rounded-lg p-3 text-[12px] text-yellow-200'>
          Capital, Amount stable, Amount token, Last history price do bot tự cập nhật sau mỗi lệnh. Chỉ field bạn sửa mới được gửi lên.
        </p>
      )}

      <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
        {renderSelect(
          'tokenInput',
          'Token',
          DCA_TOKENS.map((token) => ({ value: token, label: token }))
        )}
        {renderSelect(
          'poolVersion',
          'Pool version',
          DCA_POOL_VERSIONS.map((version) => ({ value: version, label: version }))
        )}
        {renderSelect('platform', isV4 ? 'Platform (v4 luôn là Uniswap)' : 'Platform', DCA_PLATFORMS, isV4)}
        {renderSelect(
          'defi',
          'DeFi',
          DCA_DEFIS.map((defi) => ({ value: defi, label: defi }))
        )}
        {!item &&
          renderSelect('isPause', 'Trạng thái khi tạo', [
            { value: 'true', label: 'Tạm dừng' },
            { value: 'false', label: 'Chạy ngay' },
          ])}
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
        {USER_DCA_NUMBER_FIELDS.map((field) => (
          <div key={field.key} className='flex flex-col gap-1.5'>
            <label className='text-sm font-medium text-gray-300' htmlFor={`user-dca-${field.key}`}>
              {field.label}
              {!item && field.required && <span className='text-red-400'> *</span>}
              {item && BOT_MANAGED_KEYS.includes(field.key) && <span className='text-yellow-400'> (bot)</span>}
            </label>
            <input
              className={INPUT_CLASS}
              id={`user-dca-${field.key}`}
              inputMode='decimal'
              type='text'
              value={values[field.key] || ''}
              onChange={(event) => handleChange(field.key, event.target.value)}
            />
            <span className='text-[11px] text-gray-500'>{field.hint}</span>
          </div>
        ))}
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
          {isPending ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>
    </form>
  )
}

export default UserDcaForm
