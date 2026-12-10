# Changelog — Classic Market (S&P 500 · Vàng)

## 2026-12-10
+ Thêm chế độ Theo tháng (mặc định, 12 nến gần nhất: % tháng, biên độ) / Theo năm; export `percent` để tái dùng (ClassicAsset, useClassic.ts)
+ Thêm proxy `GET /api/classic`: nến tháng Yahoo `^GSPC` (từ 1985) + `GC=F` (từ 08/2000), dùng `period1/period2` vì `range=max` bị gộp thưa (app/api/classic/route.ts)
+ Gộp nến theo tháng, timestamp `+12h` để nến mùa hè (04:00 UTC) không lệch sang tháng trước (route.ts)
+ Thêm hook `useClassic()`: đỉnh (max high) / đáy (min low) từng năm + tháng, % năm, biên độ, ATH, % so ATH; cache localStorage 1 ngày (useClassic.ts)
+ Constant mới: `CLASSIC_CACHE_TIME`, `CLASSIC_ASSETS` (app.ts), `CLASSIC_ENDPOINT` (api.ts), `QUERY_KEY.Classic`, `LOCAL_STORE_KEY.ClassicData`
