# Changelog — DCA Bot API

## 2026-12-31
+ Thêm field `takeProfitPrice` vào config: giá ≥ mức này bot bán hết và dừng (constants/dcaBot.ts, types/dcaBot.ts)
+ Sửa config: `takeProfitPrice` được xoá trắng, gửi `''` = tắt chốt lời (user-dca/helpers.ts)

## 2026-12-09
+ Thêm `DcaBotApi`: list / create / update / delete / setPause / updateCapital user-dca + testPool, đều `auth: true` (services/DcaBotApi/index.ts)
+ Response không có `_id` → throw, vì server lỗi vẫn trả 200 + `data: null` (services/DcaBotApi/index.ts)
+ Query bỏ field rỗng, tránh gửi chuỗi `"undefined"` (services/DcaBotApi/index.ts)
+ Thêm `useUserDca` + `QUERY_KEY.UserDca`, key gồm page + 4 filter (useUserDca.ts)
+ Sửa config chỉ gửi field đã đổi → không ghi đè capital / amountToken / lastHistoryPrice bot vừa cập nhật (user-dca/helpers.ts)
+ Tạo config mặc định `isPause: true`; v4 → `platform: 'uni'` (user-dca/helpers.ts)
