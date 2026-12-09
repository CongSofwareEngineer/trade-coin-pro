import fetcher from '@/configs/fetcher'
import { DCA_BOT_API_URL } from '@/constants/dcaBot'
import { TestPoolQuery, UserDca, UserDcaFilter, UserDcaListData, UserDcaPayload } from '@/types/dcaBot'

// Bỏ field rỗng: fetcher set cả undefined thành chuỗi "undefined" trên query
const cleanQuery = (query: Record<string, any>) =>
  Object.keys(query).reduce<Record<string, string>>((result, key) => {
    const value = query[key]

    if (value === undefined || value === null || value === '') return result

    return { ...result, [key]: String(value) }
  }, {})

// Service phía server catch lỗi rồi trả data: null (HTTP 200) → không có _id là thất bại
const requireUserDca = (data: any, fallback: string): UserDca => {
  if (!data?._id) throw new Error(fallback)

  return data
}

class DcaBotApi {
  static async getUserDcaList(page: number, limit: number, filter: UserDcaFilter): Promise<UserDcaListData> {
    const res = await fetcher({
      url: `${DCA_BOT_API_URL}/user-dca/all`,
      query: cleanQuery({ page, limit, ...filter }),
      auth: true,
      throwError: true,
    })

    return {
      data: res?.data?.data || [],
      pagination: res?.data?.pagination || { page, limit, total: 0, totalPages: 0 },
    }
  }

  static async createUserDca(payload: UserDcaPayload) {
    const res = await fetcher({ url: `${DCA_BOT_API_URL}/user-dca/create`, method: 'POST', body: payload, auth: true, throwError: true })

    return requireUserDca(res?.data, 'Không tạo được config')
  }

  static async updateUserDca(id: string, payload: UserDcaPayload) {
    const res = await fetcher({ url: `${DCA_BOT_API_URL}/user-dca/update/${id}`, method: 'PUT', body: payload, auth: true, throwError: true })

    return requireUserDca(res?.data, 'Không cập nhật được config')
  }

  static async deleteUserDca(id: string) {
    const res = await fetcher({ url: `${DCA_BOT_API_URL}/user-dca/delete/${id}`, method: 'DELETE', auth: true, throwError: true })

    return requireUserDca(res?.data, 'Không xoá được config')
  }

  // Server không tự đảo trạng thái: gửi đúng giá trị isPause muốn set
  static async setPause(id: string, isPause: boolean) {
    const res = await fetcher({
      url: `${DCA_BOT_API_URL}/user-dca/toggle-pause/${id}`,
      method: 'PATCH',
      body: { isPause },
      auth: true,
      throwError: true,
    })

    return requireUserDca(res?.data, 'Không đổi được trạng thái')
  }

  // Cộng amount vào cả capital và initialCapital (amount âm = rút bớt)
  static async updateCapital(id: string, amount: string) {
    const res = await fetcher({
      url: `${DCA_BOT_API_URL}/user-dca/update-capital/${id}`,
      method: 'POST',
      body: { amount },
      auth: true,
      throwError: true,
    })

    return requireUserDca(res?.data, 'Không cập nhật được vốn')
  }

  static async testPool(query: TestPoolQuery) {
    const res = await fetcher({ url: `${DCA_BOT_API_URL}/dca/test-pool`, query: cleanQuery(query), auth: true, throwError: true })

    return res?.data ?? null
  }
}

export default DcaBotApi
