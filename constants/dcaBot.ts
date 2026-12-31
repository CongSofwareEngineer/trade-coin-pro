// Backend DCA bot (NestJS trên Koyeb). Các hook cũ vẫn hard-code URL này, chưa chuyển sang đây.
export const DCA_BOT_API_URL = 'https://exuberant-jade-diencong-6e4aa722.koyeb.app' as const

// Cookie token sống bằng refresh token phía server (JWT_AUTH.expiredRefresh = 15 ngày)
export const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 15

// Trang mặc định sau khi đăng nhập
export const AUTH_HOME_PATH = '/user-dca' as const

export const AUTH_LOGIN_PATH = '/login' as const

export const PRIVATE_NAV = [
  { href: '/user-dca', label: 'User DCA' },
  { href: '/test-pool', label: 'Test Pool' },
]

export const DCA_TOKENS = ['ETH', 'BTC'] as const

export const DCA_POOL_VERSIONS = ['v3', 'v4'] as const

// Chỉ áp dụng cho pool v3, v4 luôn là Uniswap
export const DCA_PLATFORMS = [
  { value: 'uni', label: 'Uniswap' },
  { value: 'cake', label: 'PancakeSwap' },
] as const

export const DCA_DEFIS = ['AaveV3', 'Moonwell', 'Compound', 'Morpho'] as const

export const USER_DCA_LIMIT = 10

// Field số của UserDCA. required = bắt buộc khi tạo mới. Server lưu tất cả dạng string.
export const USER_DCA_NUMBER_FIELDS = [
  { key: 'stepSize', label: 'Step size', hint: 'USD tối đa mỗi lệnh', required: true },
  { key: 'slippageTolerance', label: 'Slippage (%)', hint: 'Trượt giá chấp nhận', required: true },
  { key: 'minPrice', label: 'Min price', hint: 'Giá dưới cùng của vùng mua', required: true },
  { key: 'maxPrice', label: 'Max price', hint: 'Giá trên cùng của vùng mua', required: true },
  { key: 'takeProfitPrice', label: 'Take profit price', hint: 'Giá ≥ mức này: bán hết token và dừng bot. Để trống = tắt', required: false },
  { key: 'initialCapital', label: 'Initial capital', hint: 'Vốn ban đầu (USD)', required: true },
  { key: 'capital', label: 'Capital', hint: 'Vốn hiện tại (USD)', required: true },
  { key: 'amountStable', label: 'Amount stable', hint: 'USD đã chi để mua', required: false },
  { key: 'amountToken', label: 'Amount token', hint: 'Tổng token đang giữ', required: false },
  { key: 'ratioPriceChange', label: 'Ratio price change', hint: 'Tỉ lệ biến động giá để mua / bán', required: false },
  { key: 'inventoryThreshold', label: 'Inventory threshold', hint: 'Mặc định 30', required: false },
  { key: 'minUsdToSwap', label: 'Min USD to swap', hint: 'Mặc định 10', required: false },
  { key: 'minSwapLiquidity', label: 'Min swap liquidity', hint: 'Pool phải đủ stepSize × giá trị này, mặc định 500', required: false },
  { key: 'lastHistoryPrice', label: 'Last history price', hint: 'Mốc giá giao dịch gần nhất, bot tự cập nhật', required: false },
] as const

// Field được phép xoá trắng khi sửa: gửi '' lên server = tắt tính năng
export const USER_DCA_CLEARABLE_KEYS: string[] = ['takeProfitPrice']

// Giá trị mặc định khi tạo mới, khớp default của schema UserDCA phía server
export const USER_DCA_DEFAULT_VALUES = {
  tokenInput: 'ETH',
  poolVersion: 'v3',
  platform: 'uni',
  defi: 'Morpho',
  amountStable: '0',
  amountToken: '0',
  inventoryThreshold: '30',
  minUsdToSwap: '10',
  minSwapLiquidity: '500',
}
