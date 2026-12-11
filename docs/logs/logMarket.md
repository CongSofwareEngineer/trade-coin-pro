# Log — Thị trường (`/market`): Vĩ mô · Classic · Crypto

## Route And Entry Points
- Route: `/market` → `app/market/page.tsx` (`'use client'`), 3 tab theo thứ tự: **Vĩ mô (Fed · CPI · PCE)** → **Classic** → **Crypto**.
- Tab Vĩ mô và Classic có toggle **Theo tháng** (mặc định, 12 tháng gần nhất) / **Theo năm**.
- Chỉ mount tab đang mở → tab khác không gọi API.
- API nội bộ: `GET /api/macro` → `app/api/macro/route.ts`, `GET /api/classic` → `app/api/classic/route.ts`.

## File Map
| File | Vai trò |
|---|---|
| `app/market/page.tsx` | Khung trang + thanh tab |
| `app/market/type.ts` | `MARKET_TAB`, `VIEW_MODE` (`month` / `year`) |
| `app/market/helpers.ts` | `MACRO_FIELDS`, `MACRO_RANGES`, `RECENT_MONTHS = 12`, `VIEW_MODES`, format `%` / giá / tháng / đỉnh |
| `app/market/components/ViewModeToggle` | Toggle Theo tháng / Theo năm, dùng chung Vĩ mô + Classic |
| `app/market/components/MacroTab` | Tab vĩ mô: toggle chế độ, nút Reload, giờ cache, ghép các khối bên dưới |
| `app/market/components/LatestCards` | 3 card giá trị mới nhất + chênh lệch điểm % so tháng trước |
| `app/market/components/MacroChart` | Chart 1 series (Fed / CPI YoY / PCE YoY), chế độ tháng = 12 tháng gần nhất, chế độ năm = range 5 / 10 / 20 năm / tất cả |
| `app/market/components/YearPeakTable` | Bảng đỉnh - đáy theo năm (kèm tháng), bấm năm để chọn |
| `app/market/components/MonthTable` | Bảng tháng (`title`, `peaks`): 12 tháng gần nhất hoặc 12 tháng của năm đang chọn, in đậm tháng đạt đỉnh |
| `app/market/components/CryptoTab` | Dùng lại `MarketMvrv`, `MarketCycleHigh` (BTC), `MarketFearGreed` của `/trade-info` |
| `app/market/components/ClassicTab` | Tab classic: nút Reload, giờ cache, 1 `ClassicAsset` / tài sản |
| `app/market/components/ClassicAsset` | Giá hiện tại, ATH, % so ATH, chart close; chế độ tháng = bảng 12 nến tháng gần nhất, chế độ năm = bảng đỉnh / đáy theo năm |
| `hooks/tank-query/useMacro.ts` | Query + cache localStorage 1 ngày + `buildMacro()` (YoY, đỉnh năm) |
| `hooks/tank-query/useClassic.ts` | Query + cache localStorage 1 ngày + `buildAsset()` (đỉnh / đáy năm, ATH) |
| `app/api/macro/route.ts` | Proxy sang backend Koyeb `GET /macro` (timeout 25s, cache `revalidate` 1 ngày) |
| `app/api/classic/route.ts` | Proxy Yahoo Finance nến tháng, gộp theo tháng |

## State And Flow
- Mỗi tab tự quản data qua hook riêng; page chỉ giữ `activeTab`.
- `MacroTab` / `ClassicTab` giữ `mode` (`useState`, mặc định `VIEW_MODE.Month`), không lưu localStorage. Đổi chế độ chỉ cắt lại data đã có, không gọi API.
- Cache localStorage là nguồn sự thật: `MacroData` / `ClassicData` kèm `updatedAt`. Lưu **dữ liệu đã tính** (YoY, đỉnh năm) nên mở lại không tính lại.
- React Query: `staleTime = 1 ngày`, `refetchOnWindowFocus: false`. Nút Reload → `refetchForce()` xoá cache rồi `refetch()`.
- Server route cũng cache upstream bằng `next: { revalidate: 86400 }`.
- Tab Crypto không có state riêng, mỗi panel dùng hook + cache có sẵn (`useMVRV`, `useCycleHigh`, `useFearGreed`).

## APIs
| API | Mục đích |
|---|---|
| `GET /api/macro` | Trả `{ data: { source: 'FRED', rows: { month, fedRate, cpi, pce }[] } }` từ 1959-01 |
| `GET ${DCA_BOT_API_URL}/macro` (Koyeb, repo `server-dca-nestjs`) | `{ data: { source, rows }, status }`. Bên đó gọi FRED API `api.stlouisfed.org` (`FRED_API_KEY` env Koyeb), gộp `FEDFUNDS` / `CPIAUCSL` / `PCEPI` theo tháng, timeout 15s / series, cache RAM 1 ngày. Không gọi FRED thẳng từ Vercel (FRED treo IP AWS) |
| `GET /api/classic` | Trả `{ data: { source: 'Yahoo Finance', assets: { sp500, gold: { month, open, high, low, close }[] } } }` |
| `GET https://query1.finance.yahoo.com/v8/finance/chart/<SYMBOL>?interval=1mo&period1=0&period2=<now>` | Nến tháng `^GSPC` (từ 1985), `GC=F` (từ 08/2000) |

## Flow
1. Mở `/market` → tab Vĩ mô mount → `useMacro()`.
2. Cache còn hạn (`Date.now() - updatedAt <= 1 ngày`) → trả cache, không gọi API.
3. Hết hạn → `/api/macro` → route gọi Koyeb `/macro`; Koyeb gọi song song 3 series FRED (`Promise.allSettled`), series lỗi / quá timeout thì để trống.
4. Hook `buildMacro(rows)`: YoY = `(chỉ số tháng / cùng tháng năm trước - 1) * 100`, nhóm theo năm, lấy max mỗi field + tháng đạt max.
5. Lưu cache → render card, chart + bảng.
   - Theo tháng: `months.slice(-12)`, đỉnh tính lại trong 12 tháng đó (`findPeak`), chart cũng 12 tháng.
   - Theo năm: bảng đỉnh năm, mặc định chọn năm mới nhất + bảng tháng của năm đó.
6. Tab Classic tương tự với `/api/classic` + `buildAsset()`: đỉnh năm = max `high`, đáy năm = min `low`, % năm = close cuối / open đầu. Chế độ tháng: 12 nến cuối (mới nhất lên đầu), % tháng = close / open, biên độ = high / low.

## Use Cases
- **UC-X1**: Mở trang lần đầu → gọi FRED, hiện lãi suất / CPI YoY / PCE YoY mới nhất + bảng 12 tháng gần nhất (chế độ mặc định).
- **UC-X2**: Mở lại trong 1 ngày → đọc localStorage, không gọi API.
- **UC-X9**: Đổi toggle Theo tháng ↔ Theo năm → chart + bảng đổi theo, không gọi lại API.
- **UC-X3**: (Theo năm) bấm 1 năm trong bảng → bảng tháng của năm đó, ô in đậm là tháng đạt đỉnh.
- **UC-X4**: Chart đổi series / range (5, 10, 20 năm, tất cả).
- **UC-X5**: Tab Crypto → MVRV, đỉnh chu kỳ 4 năm BTCUSDT, Fear & Greed (cache riêng từng panel).
- **UC-X6**: Tab Classic → S&P 500 và vàng: giá, ATH, % so ATH, đỉnh / đáy từng năm kèm tháng.
- **UC-X7**: Bấm Reload → xoá cache, gọi API thật.
- **UC-X8**: Năm chưa đủ 12 tháng → nhãn vàng `(n tháng)`.

## Validation Rules
| # | Rule | Xử lý |
|---|---|---|
| 1 | Cache thiếu `updatedAt` / `months` / `assets` | Coi như không có cache → gọi API |
| 2 | Cache quá 1 ngày | Gọi API |
| 3 | FRED value `.` (chưa có số liệu) | Bỏ dòng, field = `null` |
| 4 | Thiếu chỉ số tháng này hoặc cùng tháng năm trước | YoY = `null`, hiện `-` (vd CPI 10/2025 không được công bố) |
| 5 | Cả 3 series FRED fail | Route `500` → hook `null` → `No data` |
| 6 | Năm không có field nào tính được (vd 1959 chỉ có chỉ số gốc) | Bỏ khỏi bảng năm |
| 7 | Nến Yahoo thiếu `high` / `low` / `close` | Bỏ nến |
| 8 | Yahoo trả 2 record cho tháng hiện tại | Record sau ghi đè (giá live) |
| 9 | Timestamp nến tháng 04:00/05:00 UTC (DST) | `+12h` rồi lấy `YYYY-MM`, không lệch tháng |
| 10 | Cả 2 tài sản Yahoo fail | Route `500` → `No data` |
| 11 | Data < 12 tháng | Chế độ tháng hiện số tháng đang có |
| 12 | 12 tháng gần nhất vắt qua 2 năm | Đỉnh tính trên cả 12 tháng, không theo năm dương lịch |

## Constants
| Constant | Giá trị | Nơi khai báo |
|---|---|---|
| `MACRO_CACHE_TIME` | `24 * 60 * 60 * 1000` | `constants/app.ts` |
| `MACRO_START_DATE` | `'1959-01-01'` | `constants/app.ts` |
| `MACRO_TIMEOUT_MS` | `25000` (gọi Koyeb) | `constants/app.ts` |
| `MACRO_SERIES` | `FEDFUNDS`, `CPIAUCSL`, `PCEPI` | `constants/app.ts` |
| `CLASSIC_CACHE_TIME` | `24 * 60 * 60 * 1000` | `constants/app.ts` |
| `CLASSIC_ASSETS` | `sp500` = `^GSPC`, `gold` = `GC=F` | `constants/app.ts` |
| `RECENT_MONTHS` | `12` | `app/market/helpers.ts` |
| `MACRO_ENDPOINT` | `FredCsv`, `Proxy = '/api/macro'` | `constants/api.ts` |
| `CLASSIC_ENDPOINT` | `Chart`, `Proxy = '/api/classic'` | `constants/api.ts` |
| `LOCAL_STORE_KEY.MacroData` / `ClassicData` | `'MacroData'` / `'ClassicData'` | `constants/storage.ts` |
| `QUERY_KEY.Macro` / `Classic` | `'Macro'` / `'Classic'` | `constants/reactQuery.ts` |
