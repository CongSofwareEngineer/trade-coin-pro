import MarketMvrv from '@/app/trade-info/components/MarketMvrv'
import MarketCycleHigh from '@/app/trade-info/components/MarketCycleHigh'
import MarketFearGreed from '@/app/trade-info/components/MarketFearGreed'

// Dùng lại panel của /trade-info, mỗi panel tự quản data + cache riêng
const CryptoTab = () => {
  return (
    <div className='flex flex-col'>
      <MarketMvrv />
      <MarketCycleHigh tokenInput='BTC' />
      <MarketFearGreed />
    </div>
  )
}

export default CryptoTab
