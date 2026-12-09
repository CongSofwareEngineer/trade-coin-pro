# Log — `/test-pool`

Form gọi `GET /dca/test-pool` của backend DCA bot: swap thử qua pool Uniswap V3 / PancakeSwap V3 / Uniswap V4 bằng ví
của bot, xem JSON trả về. Không cần mở Swagger. Cần đăng nhập (xem `logAuth.md`).

## Route And Entry Points

| Route | File |
|---|---|
| `/test-pool` | `app/(private)/test-pool/page.tsx` (`'use client'`) |

## File Map

| Vai trò | File |
|---|---|
| Page + form + kết quả | `app/(private)/test-pool/page.tsx` |
| Gọi API | `services/DcaBotApi/index.ts` (`testPool`) |
| Option select | `constants/dcaBot.ts` (`DCA_TOKENS`, `DCA_POOL_VERSIONS`, `DCA_PLATFORMS`, `DCA_DEFIS`) |
| Type | `types/dcaBot.ts` (`TestPoolQuery`) |

## State And Flow

- `form` (`TestPoolQuery`), `isPending`, `error`, `result` (query + data / error + thời điểm + thời gian chạy) — `useState`.
- Không dùng React Query: đây là thao tác ghi (swap thật), chạy bằng async handler.

## APIs

| Method | Endpoint | Query |
|---|---|---|
| GET | `/dca/test-pool` (Bearer) | `token` ETH/BTC, `isSell`, `version` v3/v4, `platform` uni/cake (chỉ v3), `defi`, `amount` |

## Flow

1. Chọn token / chiều / version / platform / defi, nhập amount (trống = server dùng mặc định).
2. Bấm Test → `DcaBotApi.testPool(query)` (`auth: true`, `throwError: true`), không hỏi xác nhận.
3. Hiện JSON kết quả, hoặc message lỗi.

## Use Cases

- **UC-T1** Mua thử ETH qua v4 với amount mặc định (0.001).
- **UC-T2** Bán thử BTC qua PancakeSwap v3, amount tự nhập.
- **UC-T3** Chọn v4 → ô Platform khoá ở Uniswap, query không gửi `platform`.

## Validation Rules

| # | Rule |
|---|---|
| 1 | `amount` trống, hoặc là số > 0 (`BigNumber`) |
| 2 | `version = v4` → bỏ `platform` khỏi query |
| 3 | Field rỗng bị lọc khỏi query (`cleanQuery`), không gửi chuỗi `"undefined"` |

## Constants

Mặc định amount phía server: bán `0.0000001`, mua `0.001`. `defi` mặc định của form: `Morpho`, version mặc định `v4`.
