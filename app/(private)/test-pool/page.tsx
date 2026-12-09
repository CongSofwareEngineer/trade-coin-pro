'use client'
import { BigNumber } from 'bignumber.js'
import { FormEvent, ReactNode, useState } from 'react'

import { DCA_DEFIS, DCA_PLATFORMS, DCA_POOL_VERSIONS, DCA_TOKENS } from '@/constants/dcaBot'
import DcaBotApi from '@/services/DcaBotApi'
import { TestPoolQuery } from '@/types/dcaBot'
import { formatTime } from '@/utils/functions'

const INPUT_CLASS =
  'w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-[14px] text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-40'

const Field = ({ label, htmlFor, hint, children }: { label: string; htmlFor: string; hint?: string; children: ReactNode }) => (
  <div className='flex flex-col gap-2'>
    <label className='text-sm font-medium text-gray-300' htmlFor={htmlFor}>
      {label}
    </label>
    {children}
    {hint && <span className='text-[11px] text-gray-500'>{hint}</span>}
  </div>
)

type RunResult = {
  query: TestPoolQuery
  data?: any
  error?: string
  at: number
  durationMs: number
}

const TestPoolPage = () => {
  const [form, setForm] = useState<TestPoolQuery>({ token: 'ETH', isSell: false, version: 'v4', platform: 'uni', defi: 'Morpho', amount: '' })
  const [error, setError] = useState('')
  const [isPending, setIsPending] = useState(false)
  const [result, setResult] = useState<RunResult>()

  const isV4 = form.version === 'v4'

  const handleChange = <K extends keyof TestPoolQuery>(key: K, value: TestPoolQuery[K]) => setForm((previous) => ({ ...previous, [key]: value }))

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()

    const amount = form.amount?.trim() || ''

    if (amount && !(BigNumber(amount).isFinite() && BigNumber(amount).gt(0))) {
      setError('Amount phải là số > 0, hoặc để trống để dùng mặc định')

      return
    }

    // platform chỉ có nghĩa với v3
    const query: TestPoolQuery = { ...form, amount, platform: isV4 ? undefined : form.platform }
    const startedAt = Date.now()

    setError('')
    setIsPending(true)

    try {
      const data = await DcaBotApi.testPool(query)

      setResult({ query, data, at: startedAt, durationMs: Date.now() - startedAt })
    } catch (err) {
      console.error(err)
      setResult({ query, error: err instanceof Error ? err.message : 'Gọi API thất bại', at: startedAt, durationMs: Date.now() - startedAt })
    } finally {
      setIsPending(false)
    }
  }

  return (
    <div className='p-6 md:p-12 flex justify-center'>
      <div className='w-full max-w-5xl flex flex-col gap-6'>
        <div className='flex flex-col gap-1'>
          <h1 className='text-2xl font-bold text-white'>Test Pool</h1>
          <p className='text-sm text-gray-400'>Gọi GET /dca/test-pool: swap thử qua pool Uniswap / PancakeSwap V3 hoặc Uniswap V4 bằng ví của bot.</p>
        </div>

        <form className='grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-800 border border-gray-700 rounded-lg p-6' onSubmit={handleSubmit}>
          <Field htmlFor='test-pool-token' label='Token'>
            <select
              className={INPUT_CLASS}
              id='test-pool-token'
              value={form.token}
              onChange={(event) => handleChange('token', event.target.value as TestPoolQuery['token'])}
            >
              {DCA_TOKENS.map((token) => (
                <option key={token} value={token}>
                  {token}
                </option>
              ))}
            </select>
          </Field>

          <Field htmlFor='test-pool-side' label='Chiều swap'>
            <select
              className={INPUT_CLASS}
              id='test-pool-side'
              value={form.isSell ? 'sell' : 'buy'}
              onChange={(event) => handleChange('isSell', event.target.value === 'sell')}
            >
              <option value='buy'>Mua (USDC → {form.token})</option>
              <option value='sell'>Bán ({form.token} → USDC)</option>
            </select>
          </Field>

          <Field
            hint={form.isSell ? 'Trống = 0.0000001' : 'Trống = 0.001'}
            htmlFor='test-pool-amount'
            label={`Amount (${form.isSell ? form.token : 'token'})`}
          >
            <input
              className={INPUT_CLASS}
              id='test-pool-amount'
              inputMode='decimal'
              placeholder={form.isSell ? '0.0000001' : '0.001'}
              type='text'
              value={form.amount}
              onChange={(event) => handleChange('amount', event.target.value)}
            />
          </Field>

          <Field htmlFor='test-pool-version' label='Pool version'>
            <select
              className={INPUT_CLASS}
              id='test-pool-version'
              value={form.version}
              onChange={(event) => handleChange('version', event.target.value as TestPoolQuery['version'])}
            >
              {DCA_POOL_VERSIONS.map((version) => (
                <option key={version} value={version}>
                  {version}
                </option>
              ))}
            </select>
          </Field>

          <Field hint={isV4 ? 'V4 luôn là Uniswap' : undefined} htmlFor='test-pool-platform' label='Platform'>
            <select
              className={INPUT_CLASS}
              disabled={isV4}
              id='test-pool-platform'
              value={isV4 ? 'uni' : form.platform}
              onChange={(event) => handleChange('platform', event.target.value as TestPoolQuery['platform'])}
            >
              {DCA_PLATFORMS.map((platform) => (
                <option key={platform.value} value={platform.value}>
                  {platform.label}
                </option>
              ))}
            </select>
          </Field>

          <Field htmlFor='test-pool-defi' label='DeFi'>
            <select
              className={INPUT_CLASS}
              id='test-pool-defi'
              value={form.defi}
              onChange={(event) => handleChange('defi', event.target.value as TestPoolQuery['defi'])}
            >
              {DCA_DEFIS.map((defi) => (
                <option key={defi} value={defi}>
                  {defi}
                </option>
              ))}
            </select>
          </Field>

          <div className='md:col-span-3 flex items-center justify-end gap-4'>
            {error && <p className='mr-auto text-sm text-red-400'>{error}</p>}
            <button
              className='px-6 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm text-white transition-colors disabled:opacity-40'
              disabled={isPending}
              type='submit'
            >
              {isPending ? 'Đang gọi...' : 'Test'}
            </button>
          </div>
        </form>

        {result && (
          <div className='flex flex-col gap-3 bg-gray-800 border border-gray-700 rounded-lg p-6'>
            <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-gray-400'>
              <span className={result.error ? 'text-red-400' : 'text-green-400'}>{result.error ? 'Lỗi' : 'Thành công'}</span>
              <span>{formatTime(result.at)}</span>
              <span>{(result.durationMs / 1000).toFixed(1)}s</span>
              <span>
                {result.query.isSell ? 'Bán' : 'Mua'} {result.query.token} · {result.query.version}
                {result.query.platform ? ` · ${result.query.platform}` : ''} · {result.query.defi}
                {result.query.amount ? ` · ${result.query.amount}` : ''}
              </span>
            </div>

            {result.error && <p className='text-sm text-red-400'>{result.error}</p>}

            {!result.error && (
              <pre className='max-h-[60vh] overflow-auto custom-scrollbar bg-gray-900 border border-gray-700 rounded-lg p-4 text-[12px] text-gray-200 whitespace-pre-wrap break-all'>
                {JSON.stringify(result.data, null, 2)}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default TestPoolPage
