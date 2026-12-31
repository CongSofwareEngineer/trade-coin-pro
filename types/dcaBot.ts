export type DcaToken = 'ETH' | 'BTC'

export type DcaPoolVersion = 'v3' | 'v4'

export type DcaPlatform = 'uni' | 'cake'

export type DcaDefi = 'AaveV3' | 'Moonwell' | 'Compound' | 'Morpho'

export type AuthUser = {
  _id: string
  phone: string
  name: string
  createdAt?: string
  updatedAt?: string
}

export type UserDca = {
  _id: string
  tokenInput: DcaToken
  stepSize: string
  slippageTolerance: string
  maxPrice: string
  minPrice: string
  takeProfitPrice?: string
  initialCapital: string
  capital: string
  amountStable: string
  amountToken: string
  ratioPriceChange?: string
  inventoryThreshold?: string
  minUsdToSwap?: string
  minSwapLiquidity?: string
  lastHistoryPrice?: string
  isPause?: boolean
  poolVersion?: DcaPoolVersion
  platform?: DcaPlatform
  defi?: DcaDefi
  createdAt?: string
}

// Body gửi lên create / update: mọi field số là string, field rỗng không gửi
export type UserDcaPayload = Partial<Omit<UserDca, '_id' | 'createdAt'>>

export type UserDcaFilter = {
  tokenInput?: DcaToken
  isPause?: 'true' | 'false'
  defi?: DcaDefi
  platform?: DcaPlatform
}

export type UserDcaListData = {
  data: UserDca[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export type TestPoolQuery = {
  token: DcaToken
  isSell: boolean
  version: DcaPoolVersion
  platform?: DcaPlatform
  defi: DcaDefi
  amount?: string
}
