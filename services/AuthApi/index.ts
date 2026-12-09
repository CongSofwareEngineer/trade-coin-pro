import { COOKIE_KEYS } from '@/constants/cookie'
import { AUTH_COOKIE_MAX_AGE, AUTH_LOGIN_PATH, DCA_BOT_API_URL } from '@/constants/dcaBot'
import { deleteCookie, getCookie, setCookie } from '@/Cookie'
import { AuthUser } from '@/types/dcaBot'

// Dùng fetch thô (không qua fetcher) vì fetcher gọi ngược lại AuthApi.refreshToken khi gặp 401
const TOKEN_COOKIE_OPTIONS = { httpOnly: true, maxAge: AUTH_COOKIE_MAX_AGE }

// Nhiều request cùng 401 một lúc chỉ refresh 1 lần
let refreshPromise: Promise<string | null> | null = null

const postJson = async (path: string, body: unknown) => {
  const response = await fetch(`${DCA_BOT_API_URL}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body),
  })
  const result = await response.json().catch(() => null)

  return { ok: response.ok, result }
}

const errorMessage = (result: any, fallback: string) => {
  const message = result?.message

  return (Array.isArray(message) ? message.join(', ') : message) || fallback
}

class AuthApi {
  static async login(phone: string, password: string): Promise<AuthUser> {
    const { ok, result } = await postJson('/user/login', { phone, password })
    const tokenAccess = result?.data?.tokenAccess
    const tokenRefresh = result?.data?.tokenRefresh

    if (!ok || !tokenAccess || !tokenRefresh) throw new Error(errorMessage(result, 'Đăng nhập thất bại'))

    await Promise.all([
      setCookie(COOKIE_KEYS.AccessToken, tokenAccess, TOKEN_COOKIE_OPTIONS),
      setCookie(COOKIE_KEYS.RefreshToken, tokenRefresh, TOKEN_COOKIE_OPTIONS),
    ])

    return result?.data?.user
  }

  static refreshToken(): Promise<string | null> {
    if (!refreshPromise) {
      refreshPromise = AuthApi.requestRefresh().finally(() => {
        refreshPromise = null
      })
    }

    return refreshPromise
  }

  private static async requestRefresh(): Promise<string | null> {
    try {
      const tokenRefresh = await getCookie<string>(COOKIE_KEYS.RefreshToken)

      if (!tokenRefresh) return null

      const { ok, result } = await postJson('/auth/refresh', { tokenRefresh })
      const tokenAccess = result?.data?.tokenAccess

      if (!ok || !tokenAccess) return null

      await setCookie(COOKIE_KEYS.AccessToken, tokenAccess, TOKEN_COOKIE_OPTIONS)

      return tokenAccess
    } catch (error) {
      console.error('Refresh token error:', error)

      return null
    }
  }

  static async logout(isRedirect = true) {
    await deleteCookie([COOKIE_KEYS.AccessToken, COOKIE_KEYS.RefreshToken])

    if (!isRedirect || typeof window === 'undefined') return

    window.location.href = `${AUTH_LOGIN_PATH}?redirect=${encodeURIComponent(window.location.pathname)}`
  }
}

export default AuthApi
