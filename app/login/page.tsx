import { redirect } from 'next/navigation'

import LoginForm from './client'

import { COOKIE_KEYS } from '@/constants/cookie'
import { AUTH_HOME_PATH } from '@/constants/dcaBot'
import { hasCookie } from '@/Cookie'

// luôn đọc cookie theo từng request, không prerender tĩnh
export const dynamic = 'force-dynamic'

const LoginPage = async () => {
  // đã đăng nhập thì vào thẳng trang trong
  const isLogin = await hasCookie(COOKIE_KEYS.RefreshToken)

  if (isLogin) redirect(AUTH_HOME_PATH)

  return <LoginForm />
}

export default LoginPage
