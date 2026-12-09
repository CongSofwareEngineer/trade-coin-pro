# Log — Đăng nhập + cổng `(private)`

Đăng nhập vào backend DCA bot (`server-dca-nestjs`, Koyeb) bằng phone + password. Token lưu ở cookie httpOnly của
chính web này, `fetcher({ auth: true })` gửi `Authorization: Bearer`. Mọi trang trong `app/(private)/` chỉ vào được khi
đã đăng nhập. Token hết hạn → tự refresh 1 lần; refresh hỏng → logout về `/login`.

## Route And Entry Points

| Route | File |
|---|---|
| `/login` | `app/login/page.tsx` (server: có cookie thì redirect `/user-dca`) + `app/login/client.tsx` (form) |
| Cổng `(private)` | `app/(private)/layout.tsx` (server, `force-dynamic`) |
| Trang được bảo vệ | `/test-pool`, `/user-dca` (folder `(private)` không đổi URL) |

## File Map

| Vai trò | File |
|---|---|
| Cổng check login | `app/(private)/layout.tsx` |
| Header menu + Đăng xuất | `app/(private)/Components/PrivateHeader/index.tsx` |
| Login / refresh / logout | `services/AuthApi/index.ts` |
| Gắn Bearer, refresh khi 401 | `configs/fetcher/index.ts` |
| Cookie server action (`setCookie` nhận thêm `options`) | `Cookie/index.ts` |
| Tên cookie | `constants/cookie.ts` (`AccessToken`, `RefreshToken`) |
| URL backend, path, max age | `constants/dcaBot.ts` |
| Type `AuthUser` | `types/dcaBot.ts` |

## State And Flow

- Token chỉ nằm ở cookie `AccessToken` / `RefreshToken` (httpOnly, maxAge 15 ngày = JWT refresh của server).
  Cookie đọc / ghi qua server action `Cookie/index.ts`.
- `AuthApi` dùng `fetch` thô (không qua `fetcher`) để tránh vòng lặp: fetcher gọi `AuthApi.refreshToken()`.
- `refreshToken()` gộp các lần gọi đồng thời vào 1 promise → nhiều request cùng 401 chỉ refresh 1 lần.
- Cookie của backend (`tokenAccess` trên domain Koyeb) **không** được dùng: trình duyệt chặn cookie khác domain.

## APIs

| Method | Endpoint (backend) | Việc |
|---|---|---|
| POST | `/user/login` body `{ phone, password }` | Trả `{ data: { user, tokenAccess, tokenRefresh } }` (user không có password) |
| POST | `/auth/refresh` body `{ tokenRefresh }` | Trả `{ data: { status, tokenAccess } }` |

## Flow

1. Vào `/test-pool` chưa có cookie `RefreshToken` → layout `redirect('/login')`.
2. Login OK → `setCookie` 2 token → `window.location.replace(redirect || '/user-dca')`.
3. Gọi API `auth: true`: lấy `AccessToken`; không có → `refreshToken()`; vẫn không có → `logout()`.
4. API trả 401 → `refreshToken()` → có token mới thì gọi lại 1 lần với `auth: <token>` (string, không lặp lại nhánh 401).
5. Refresh thất bại → xoá 2 cookie → `/login?redirect=<trang hiện tại>`.
6. Nút Đăng xuất → xoá cookie → `/login`.

## Use Cases

- **UC-A1** Chưa đăng nhập mở `/user-dca` → về `/login`.
- **UC-A2** Đã đăng nhập mở `/login` → về `/user-dca`.
- **UC-A3** Access token hết hạn (15') giữa lúc thao tác → tự refresh, user không thấy gì.
- **UC-A4** Refresh token hết hạn (15 ngày) → lần gọi API kế tiếp đá về `/login?redirect=…`, login xong quay lại đúng trang.
- **UC-A5** `?redirect=//evil.com` → bị bỏ, về `/user-dca`.

## Validation Rules

| # | Rule | Ở đâu |
|---|---|---|
| 1 | Phone + password không rỗng | `app/login/client.tsx` |
| 2 | Login phải trả đủ `tokenAccess` + `tokenRefresh`, không thì báo message của server | `AuthApi.login` |
| 3 | `redirect` phải bắt đầu `/` và không phải `//` | `getRedirectPath` |
| 4 | Cổng chỉ check **có** cookie `RefreshToken`; token sai / hết hạn do bước 401 xử lý | `app/(private)/layout.tsx` |

## Constants

`DCA_BOT_API_URL`, `AUTH_COOKIE_MAX_AGE` (15 ngày), `AUTH_HOME_PATH` (`/user-dca`), `AUTH_LOGIN_PATH`, `PRIVATE_NAV`
(`constants/dcaBot.ts`); `COOKIE_KEYS.AccessToken`, `COOKIE_KEYS.RefreshToken` (`constants/cookie.ts`).
