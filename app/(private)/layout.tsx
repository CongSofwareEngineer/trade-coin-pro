import { redirect } from 'next/navigation'
import { PropsWithChildren } from 'react'

import PrivateHeader from './Components/PrivateHeader'

import { COOKIE_KEYS } from '@/constants/cookie'
import { AUTH_LOGIN_PATH } from '@/constants/dcaBot'
import { hasCookie } from '@/Cookie'

// luôn đọc cookie theo từng request, không bao giờ prerender tĩnh (hasCookie nuốt lỗi dynamic của Next)
export const dynamic = 'force-dynamic'

// Cổng đăng nhập cho mọi trang trong (private). Có refresh token mới vào được;
// token sai / hết hạn thì fetcher gặp 401 → refresh thất bại → logout về /login.
const PrivateLayout = async ({ children }: PropsWithChildren) => {
  const isLogin = await hasCookie(COOKIE_KEYS.RefreshToken)

  if (!isLogin) redirect(AUTH_LOGIN_PATH)

  return (
    <div className='min-h-screen bg-gray-900'>
      <PrivateHeader />
      {children}
    </div>
  )
}

export default PrivateLayout
