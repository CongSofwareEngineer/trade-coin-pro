# Log — `/user-dca`

Quản lý config chiến lược của DCA bot (`UserDCA` trên backend): danh sách + lọc + phân trang, tạo, sửa, tạm dừng /
chạy, cộng / rút vốn, xoá. Thay cho việc sửa data trên Swagger. Cần đăng nhập (xem `logAuth.md`).

## Route And Entry Points

| Route | File |
|---|---|
| `/user-dca` | `app/(private)/user-dca/page.tsx` (`'use client'`) |

## File Map

| Vai trò | File |
|---|---|
| Page: filter, danh sách, action | `app/(private)/user-dca/page.tsx` |
| Dòng config (Vùng giá / Capital / Last price + nút Chi tiết, mobile 1 cột) | `app/(private)/user-dca/Components/UserDcaItem/index.tsx` |
| Form tạo / sửa | `app/(private)/user-dca/Components/UserDcaForm/index.tsx` |
| Form cộng / rút vốn | `app/(private)/user-dca/Components/CapitalForm/index.tsx` |
| Xác nhận xoá | `app/(private)/user-dca/Components/ConfirmDelete/index.tsx` |
| Init / validate / build payload / format số | `app/(private)/user-dca/helpers.ts` |
| React Query | `hooks/tank-query/useUserDca.ts` (`QUERY_KEY.UserDca`) |
| Gọi API | `services/DcaBotApi/index.ts` |
| Field + default | `constants/dcaBot.ts` (`USER_DCA_NUMBER_FIELDS`, `USER_DCA_DEFAULT_VALUES`, `USER_DCA_LIMIT`) |
| Types | `types/dcaBot.ts` (`UserDca`, `UserDcaPayload`, `UserDcaFilter`, `UserDcaListData`) |
| Dùng lại từ `/economy` | `Pagination`, `StateView` (`LoadingState`, `ErrorState`, `EmptyState`) |

## State And Flow

- `page`, `filter` (`tokenInput`, `isPause`, `defi`, `platform`), `pendingId` (đang toggle), `actionError` — `useState`.
- Đổi filter → về trang 1. Query key: `[UserDca, page, limit, tokenInput, isPause, defi, platform]`.
- Form / xác nhận mở qua `useModal().openModal`; mỗi form tự giữ `isPending`, lỗi inline, xong thì `refetch()` + `closeModal()`.
- Server lỗi trả HTTP 200 + `data: null` → `DcaBotApi` coi response không có `_id` là thất bại và throw.

## APIs

| Method | Endpoint (Bearer) | Việc |
|---|---|---|
| GET | `/user-dca/all?page&limit&tokenInput&isPause&defi&platform` | Danh sách + `pagination` |
| POST | `/user-dca/create` | Tạo config (luôn tạo mới) |
| PUT | `/user-dca/update/:id` | `$set` các field gửi lên |
| PATCH | `/user-dca/toggle-pause/:id` body `{ isPause }` | Set đúng giá trị gửi lên (server không tự đảo) |
| POST | `/user-dca/update-capital/:id` body `{ amount }` | Cộng `amount` vào `capital` + `initialCapital` |
| DELETE | `/user-dca/delete/:id` | Xoá config |

## Flow

1. Mở trang → `useUserDca` tải danh sách.
2. **Tạo**: form với default (`v3`, `uni`, `Morpho`, `inventoryThreshold 30`, `minUsdToSwap 10`, `minSwapLiquidity 500`,
   `amountStable/amountToken 0`) và **mặc định Tạm dừng** → validate → POST → refetch.
3. **Sửa**: form điền sẵn → validate → chỉ gửi field đã đổi → PUT → refetch.
4. **Dừng / Chạy**: PATCH `isPause = !item.isPause` → refetch.
5. **Vốn**: nhập amount (âm = rút), xem trước capital / initial sau khi đổi → POST → refetch.
6. **Xoá**: xác nhận → DELETE → refetch.

## Use Cases

- **UC-U1** Lọc config ETH đang chạy.
- **UC-U2** Tạo config BTC mới, kiểm tra xong mới bấm Chạy.
- **UC-U3** Sửa stepSize trong khi bot đang chạy → chỉ `stepSize` được gửi, `capital` / `amountToken` / `lastHistoryPrice`
  bot vừa cập nhật không bị ghi đè.
- **UC-U4** Nạp thêm 100 USD vốn; rút 50 USD bằng `-50`.
- **UC-U5** Chuyển config sang v4 → platform tự thành `uni`.
- **UC-U6** Đặt `takeProfitPrice` → giá chạm mức đó bot bán hết token và tự Tạm dừng. Muốn chạy lại khi giá vẫn trên mức này thì
  nâng hoặc xoá trắng `takeProfitPrice` trước khi bấm Chạy, nếu không tick sau bot lại dừng.

## Validation Rules

| # | Rule | Ở đâu |
|---|---|---|
| 1 | Token bắt buộc | `validateValues` |
| 2 | Tạo mới: bắt buộc `stepSize`, `slippageTolerance`, `minPrice`, `maxPrice`, `initialCapital`, `capital` | `validateValues` |
| 3 | Sửa: field đang có giá trị không được xoá trắng, trừ `USER_DCA_CLEARABLE_KEYS` (`takeProfitPrice`): gửi `''` = tắt | `validateValues` |
| 4 | Field số phải là số hữu hạn, ≥ 0 | `validateValues` |
| 5 | `minPrice < maxPrice` | `validateValues` |
| 6 | Sửa: chỉ gửi field khác giá trị đang lưu; không đổi gì → báo "Chưa có thay đổi nào" | `buildPayload` / form |
| 7 | `poolVersion = v4` → `platform = uni` | `buildPayload` + form |
| 8 | Vốn: amount là số khác 0; capital / initialCapital sau khi đổi không âm | `CapitalForm` |

## Constants

`USER_DCA_LIMIT = 10`, `USER_DCA_NUMBER_FIELDS` (14 field số, `required`), `USER_DCA_CLEARABLE_KEYS`, `USER_DCA_DEFAULT_VALUES`, `DCA_TOKENS`,
`DCA_POOL_VERSIONS`, `DCA_PLATFORMS`, `DCA_DEFIS` (`constants/dcaBot.ts`). Số hiển thị: `formatNumber` (6 số lẻ, ROUND_DOWN).
