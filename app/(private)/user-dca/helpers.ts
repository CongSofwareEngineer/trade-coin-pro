import { BigNumber } from 'bignumber.js'

import { USER_DCA_CLEARABLE_KEYS, USER_DCA_DEFAULT_VALUES, USER_DCA_NUMBER_FIELDS } from '@/constants/dcaBot'
import { UserDca, UserDcaPayload } from '@/types/dcaBot'

export type UserDcaFormValues = Record<string, string>

export const SELECT_KEYS = ['tokenInput', 'poolVersion', 'platform', 'defi'] as const

export const formatNumber = (value?: string | number) => {
  if (value === undefined || value === null || value === '') return '—'
  if (!BigNumber(value).isFinite()) return String(value)

  return BigNumber(value).decimalPlaces(6, BigNumber.ROUND_DOWN).toFormat()
}

export const isValidNumber = (value: string) => BigNumber(value).isFinite()

export const getInitialValues = (item?: UserDca): UserDcaFormValues => {
  // Tạo mới: mặc định tạm dừng, bật lại khi đã kiểm tra xong config
  if (!item) return { ...USER_DCA_DEFAULT_VALUES, isPause: 'true' }

  const values: UserDcaFormValues = {}

  USER_DCA_NUMBER_FIELDS.forEach((field) => {
    values[field.key] = item[field.key] ?? ''
  })
  SELECT_KEYS.forEach((key) => {
    values[key] = item[key] ?? ''
  })

  return values
}

/** Trả về message lỗi đầu tiên, rỗng là hợp lệ */
export const validateValues = (values: UserDcaFormValues, item?: UserDca) => {
  if (!values.tokenInput) return 'Vui lòng chọn token'

  for (const field of USER_DCA_NUMBER_FIELDS) {
    const value = values[field.key]?.trim() || ''

    if (!value) {
      if (!item && field.required) return `Vui lòng nhập ${field.label}`
      // Không cho xoá trắng field đang có giá trị: bot sẽ đọc chuỗi rỗng
      if (item && item[field.key] && !USER_DCA_CLEARABLE_KEYS.includes(field.key)) return `${field.label} không được để trống`

      continue
    }

    if (!isValidNumber(value)) return `${field.label} phải là số`
    if (BigNumber(value).lt(0)) return `${field.label} không được âm`
  }

  if (values.minPrice && values.maxPrice && !BigNumber(values.minPrice).lt(values.maxPrice)) return 'Min price phải nhỏ hơn Max price'

  return ''
}

/**
 * Tạo mới: gửi mọi field có giá trị.
 * Sửa: chỉ gửi field đã đổi, tránh ghi đè capital / amountToken / lastHistoryPrice mà bot vừa cập nhật.
 */
export const buildPayload = (values: UserDcaFormValues, item?: UserDca): UserDcaPayload => {
  const payload: Record<string, any> = {}
  const keys = [...USER_DCA_NUMBER_FIELDS.map((field) => field.key), ...SELECT_KEYS]

  keys.forEach((key) => {
    const value = values[key]?.trim() || ''

    if (!value) {
      if (item?.[key as keyof UserDca] && USER_DCA_CLEARABLE_KEYS.includes(key)) payload[key] = ''

      return
    }
    if (item && value === String(item[key as keyof UserDca] ?? '')) return

    payload[key] = value
  })

  // v4 luôn là Uniswap: bỏ platform đã chọn, chỉ gửi 'uni' khi giá trị đang lưu khác 'uni'
  if (values.poolVersion === 'v4') {
    delete payload.platform
    if (item?.platform !== 'uni') payload.platform = 'uni'
  }
  if (!item) payload.isPause = values.isPause === 'true'

  return payload
}
