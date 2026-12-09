import { isEmpty } from 'lodash'

import { IFetch, ReturnData } from './type'

import { COOKIE_KEYS } from '@/constants/cookie'
import { getCookie } from '@/Cookie'
import AuthApi from '@/services/AuthApi'

// import { showNotificationError } from '@/utils/Notification/index'

export default async function fetcher<T = any>(options: IFetch): Promise<ReturnData<T> | null> {
  const {
    url,
    method = 'GET',
    query = undefined,
    body = undefined,
    formData = undefined,
    auth = undefined,
    throwError = false,
    showError = false,
    fromBacoor = false,
    baseUrl = '',
    headers = {},
    ...config
  } = options
  const callUrl: URL = url?.includes('http') ? new URL(url) : new URL(url, baseUrl || window.origin)

  if (query) {
    Object.keys(query).forEach((key) => {
      const values = Array.isArray(query[key]) ? query[key] : [query[key]]

      values.forEach((v: any) => {
        if (callUrl.searchParams.has(key)) {
          callUrl.searchParams.append(key, v)
        } else {
          callUrl.searchParams.set(key, v)
        }
      })
    })
  }
  // if (url?.includes(DLN_URL) || baseUrl?.includes(DLN_URL)) {
  //   callUrl.searchParams.set('accesstoken', 'd6c45897b8f6')
  // }

  const headersConfig = new Headers({
    'content-type': 'application/json',
    accept: 'application/json',
    ...headers,
  })

  if (fromBacoor) {
    headersConfig.set('from-bacoor-with-love', 'true')
  }
  if (auth) {
    if (typeof auth === 'string') {
      headersConfig.set('Authorization', `Bearer ${auth}`)
    } else {
      // chưa có access token → thử refresh trước khi báo lỗi
      const accessToken = (await getCookie(COOKIE_KEYS.AccessToken)) || (await AuthApi.refreshToken())

      if (accessToken) {
        headersConfig.set('Authorization', `Bearer ${accessToken}`)
      } else {
        console.error('Access token not found!')
        await AuthApi.logout()
        if (throwError) {
          throw new Error('Access token not found!')
        }

        return null
      }
    }
  }

  const fetchInit: RequestInit = {
    headers: headersConfig,
    method,
    ...config,
  }

  if (body) {
    fetchInit.body = JSON.stringify(body)
  }

  const resFetch = await fetch(callUrl.href, fetchInit)

  // access token hết hạn → refresh 1 lần rồi gọi lại với token mới (auth dạng string nên không lặp lại nhánh này)
  if (resFetch.status === 401 && auth === true) {
    const newAccessToken = await AuthApi.refreshToken()

    if (newAccessToken) return fetcher<T>({ ...options, auth: newAccessToken })

    await AuthApi.logout()
    if (throwError) {
      throw new Error('Phiên đăng nhập đã hết hạn')
    }

    return null
  }

  const resJson = await resFetch.json()

  if (!resFetch.ok && throwError) {
    const message = Array.isArray(resJson?.message) ? resJson?.message.join(', ') : resJson?.message

    throw new Error(message || `Request failed (${resFetch.status})`)
  }

  if (!isEmpty(resJson)) {
    return {
      statusCode: 200,
      data: resJson?.data || resJson,
      message: 'success',
    }
  }

  // if (url?.includes(DLN_URL) || baseUrl?.includes(DLN_URL)) {
  //   return resJson ? { data: resJson, statusCode: 200, message: '' } : null
  // }

  console.log(resJson)
  // if (showError) {
  //   if (resJson?.message) {
  //     showNotificationError(resJson?.message)
  //   } else {
  //     showNotificationError('API Error')
  //   }
  // }

  if (throwError) {
    throw Error(resJson?.message)
  }

  return null
}
