# Changelog — Macro (Fed · CPI · PCE)

## 2026-12-11
+ Fix: Vercel `/api/macro` pending mãi (FRED `fredgraph.csv` treo với IP cloud) → chuyển sang API chính thức `api.stlouisfed.org/fred/series/observations` (JSON, cần `FRED_API_KEY`) (route.ts)
+ Mỗi series FRED timeout 15s (`MACRO_TIMEOUT_MS`), quá hạn → series rỗng, route vẫn trả phần còn lại thay vì treo (route.ts)
+ Thiếu `FRED_API_KEY` → route `500` ngay (route.ts)

## 2026-12-10
+ Thêm đáy theo năm `fedRateLow` / `cpiYoYLow` / `pceYoYLow` (`findLow`), bảng năm hiện "đỉnh - đáy" (useMacro.ts)
+ Fix: cache cũ (localStorage / React Query) thiếu đáy → hiện `-`; giờ `years` luôn tính lại từ `months` qua `buildYears` (useMacro.ts)
+ Thêm chế độ Theo tháng (mặc định, 12 tháng gần nhất, đỉnh tính trong 12 tháng) / Theo năm; export `findPeak` để tái dùng (MacroTab, useMacro.ts)
+ Thêm proxy `GET /api/macro`: FRED CSV `FEDFUNDS` / `CPIAUCSL` / `PCEPI` từ 1959, gộp theo tháng, 1 series lỗi vẫn trả phần còn lại (app/api/macro/route.ts)
+ Server cache upstream `revalidate` 1 ngày (route.ts)
+ Thêm hook `useMacro()`: CPI / PCE tính YoY %, đỉnh từng năm + tháng đạt đỉnh, cache localStorage 1 ngày, `refetchForce` xoá cache (useMacro.ts)
+ Thiếu số liệu tháng gốc → YoY `null`, không tính sai (useMacro.ts)
+ Constant mới: `MACRO_CACHE_TIME`, `MACRO_START_DATE`, `MACRO_SERIES` (app.ts), `MACRO_ENDPOINT` (api.ts), `QUERY_KEY.Macro`, `LOCAL_STORE_KEY.MacroData`
