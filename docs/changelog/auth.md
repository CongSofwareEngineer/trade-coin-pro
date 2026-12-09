# Changelog — Auth

## 2026-12-09
+ Thêm login vào DCA bot: token lưu cookie httpOnly `AccessToken` / `RefreshToken` (15 ngày) (services/AuthApi/index.ts)
+ Thêm cổng `(private)`: không có cookie `RefreshToken` → `redirect('/login')`, `force-dynamic` (app/(private)/layout.tsx)
+ `auth: true` không có access token → refresh trước; 401 → refresh 1 lần rồi gọi lại; refresh hỏng → logout về `/login` (fetcher/index.ts)
+ `throwError: true` giờ throw cả khi HTTP không ok, kèm `message` của server (fetcher/index.ts)
+ `setCookie` nhận thêm `options` (`httpOnly`, `maxAge`), mặc định giữ như cũ (Cookie/index.ts)
+ `?redirect=` chỉ nhận path nội bộ, chặn `//domain` (app/login/client.tsx)
