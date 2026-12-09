'use client'
import { FormEvent, useState } from 'react'

import { AUTH_HOME_PATH } from '@/constants/dcaBot'
import AuthApi from '@/services/AuthApi'

const INPUT_CLASS =
  'w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-[15px] text-white focus:outline-none focus:ring-2 focus:ring-blue-500'

// chỉ cho redirect về path nội bộ, chặn open redirect kiểu //evil.com
const getRedirectPath = () => {
  const redirect = new URLSearchParams(window.location.search).get('redirect') || ''

  if (!redirect.startsWith('/') || redirect.startsWith('//')) return AUTH_HOME_PATH

  return redirect
}

const LoginForm = () => {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isPending, setIsPending] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    if (!phone.trim() || !password) {
      setError('Vui lòng nhập số điện thoại và mật khẩu')

      return
    }

    setError('')
    setIsPending(true)

    try {
      await AuthApi.login(phone.trim(), password)
      // reload hẳn để layout private đọc lại cookie phía server
      window.location.replace(getRedirectPath())
    } catch (err) {
      console.error(err)
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại')
      setIsPending(false)
    }
  }

  return (
    <div className='min-h-screen bg-gray-900 p-6 flex items-center justify-center'>
      <form className='w-full max-w-sm flex flex-col gap-4 bg-gray-800 border border-gray-700 rounded-lg p-6' onSubmit={handleSubmit}>
        <h1 className='text-2xl font-bold text-white'>Đăng nhập</h1>

        <div className='flex flex-col gap-2'>
          <label className='text-sm font-medium text-gray-300' htmlFor='login-phone'>
            Số điện thoại
          </label>
          <input
            autoComplete='username'
            className={INPUT_CLASS}
            id='login-phone'
            inputMode='tel'
            type='text'
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>

        <div className='flex flex-col gap-2'>
          <label className='text-sm font-medium text-gray-300' htmlFor='login-password'>
            Mật khẩu
          </label>
          <input
            autoComplete='current-password'
            className={INPUT_CLASS}
            id='login-password'
            type='password'
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        {error && <p className='text-sm text-red-400'>{error}</p>}

        <button
          className='px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm text-white transition-colors disabled:opacity-40'
          disabled={isPending}
          type='submit'
        >
          {isPending ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
    </div>
  )
}

export default LoginForm
