'use client'
import Link from 'next/link'
import { useState } from 'react'

import { MARKET_TAB } from './type'
import MacroTab from './components/MacroTab'
import ClassicTab from './components/ClassicTab'
import CryptoTab from './components/CryptoTab'

import { PRIVATE_NAV } from '@/constants/dcaBot'
import { cn } from '@/utils/functions'

const TABS = [
  { key: MARKET_TAB.Macro, label: 'Vĩ mô (Fed · CPI · PCE)' },
  { key: MARKET_TAB.Classic, label: 'Classic' },
  { key: MARKET_TAB.Crypto, label: 'Crypto' },
]

const NAV_LINKS = [{ href: '/trade-info', label: 'Trade Info' }, ...PRIVATE_NAV]

const MarketPage = () => {
  const [activeTab, setActiveTab] = useState<MARKET_TAB>(MARKET_TAB.Macro)

  return (
    <div className='min-h-screen bg-gray-900 p-3 md:p-12 flex justify-center'>
      <div className='w-full max-w-7xl flex flex-col gap-4 md:gap-6'>
        <div className='flex flex-wrap items-center gap-3 md:gap-4'>
          <h1 className='text-xl md:text-2xl font-bold text-white'>Thị trường</h1>

          <div
            className='order-last md:order-none w-full md:w-auto flex gap-1 overflow-x-auto custom-scrollbar bg-gray-800 border border-gray-700 rounded-lg p-1'
            role='tablist'
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key

              return (
                <button
                  key={tab.key}
                  aria-selected={isActive}
                  className={cn(
                    'flex-1 md:flex-none whitespace-nowrap px-3 py-2 md:py-1.5 rounded-md text-xs uppercase transition-colors',
                    isActive ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
                  )}
                  role='tab'
                  type='button'
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <nav className='flex flex-wrap gap-2 ml-auto'>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                className='px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-md text-xs text-gray-300 hover:text-white transition-colors'
                href={item.href}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Chỉ mount tab đang mở → tab khác không gọi API */}
        <div role='tabpanel'>
          {activeTab === MARKET_TAB.Macro && <MacroTab />}
          {activeTab === MARKET_TAB.Classic && <ClassicTab />}
          {activeTab === MARKET_TAB.Crypto && <CryptoTab />}
        </div>
      </div>
    </div>
  )
}

export default MarketPage
