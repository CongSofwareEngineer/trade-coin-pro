'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

import { PRIVATE_NAV } from '@/constants/dcaBot'
import AuthApi from '@/services/AuthApi'
import { cn } from '@/utils/functions'

const PrivateHeader = () => {
  const pathname = usePathname()
  const [isPending, setIsPending] = useState(false)

  const handleLogout = async () => {
    setIsPending(true)
    await AuthApi.logout(false)
    window.location.replace('/login')
  }

  return (
    <header className='flex flex-wrap items-center justify-between gap-3 border-b border-gray-700 bg-gray-800 px-6 py-3'>
      <nav className='flex gap-1'>
        <Link className='px-3 py-1.5 rounded-md text-sm text-gray-400 hover:text-white transition-colors' href='/trade-info'>
          ← Trade Info
        </Link>
        {PRIVATE_NAV.map((item) => (
          <Link
            key={item.href}
            className={cn(
              'px-3 py-1.5 rounded-md text-sm transition-colors',
              pathname === item.href ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
            )}
            href={item.href}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <button
        className='px-3 py-1.5 bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-lg text-sm text-white transition-colors disabled:opacity-40'
        disabled={isPending}
        type='button'
        onClick={handleLogout}
      >
        {isPending ? 'Đang thoát...' : 'Đăng xuất'}
      </button>
    </header>
  )
}

export default PrivateHeader
